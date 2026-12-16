#!/usr/bin/env python3
"""Run AI Learning on this computer and let it chat through a ChatGPT Plus or Pro plan.

This small local program does three things:
1. Serves the course at http://127.0.0.1:1455/ so the browser can sign in.
2. Handles "Sign in with ChatGPT" (OpenAI's open-source, locally hosted flow). The sign-in
   returns to this computer, which is why a plain HTML file cannot do it alone.
3. Relays lesson chats to OpenAI with the learner's own plan. Sign-in details are kept in
   ~/.ai-learning-mariah, outside the browser, in files only this user account can read.

The helper listens on this computer only and ignores requests from other websites. It does not
protect against other programs running under the same user account, which could read those files.

Needs Python 3.8 or later. No packages to install. Stop it with Control-C.
"""
import base64
import hashlib
import hmac
import json
import os
import secrets
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PORT = 1455
ORIGIN = 'http://127.0.0.1:%d' % PORT
REDIRECT = ORIGIN + '/auth/callback'
# The two addresses can be pointed at a local stand-in when testing.
AUTH = os.environ.get('AI_LEARNING_AUTH', 'https://auth.openai.com').rstrip('/')
API = os.environ.get('AI_LEARNING_API', 'https://api.openai.com/v1').rstrip('/')
RESOURCE = 'https://api.openai.com/v1'
SCOPE = 'openid profile email offline_access resource.invoke chatgpt.tokens.use.direct'
PLAN_SCOPE = 'chatgpt.tokens.use.direct'
HOME = Path(os.environ.get('AI_LEARNING_HOME', str(Path.home() / '.ai-learning-mariah')))
HOST_FILE = HOME / 'host.json'
CRED_FILE = HOME / 'chatgpt.json'
HEADER = 'X-AI-Learning'
INSTRUCTIONS = ('The user is a beginner practicing prompts from a course about using AI at work. '
                'The exercises use fictional data. Keep replies concise and follow the prompt as written.')
TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
         '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp',
         '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf',
         '.zip': 'application/zip',
         '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
         '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}
LIMITS = {'subscription_sharing_usage_limit_exceeded':
          'You have reached your ChatGPT plan’s limit for now. Try again later, or use the sample reply.',
          'subscription_sharing_usage_unavailable':
          'Your ChatGPT plan can’t be used here right now. This needs ChatGPT Plus or Pro.'}

lock = threading.Lock()   # one sign-in, renewal or sign-out at a time, so none can undo another
session = {'epoch': 0}     # goes up at every sign-out, which stops replies still streaming
# Refresh errors OpenAI documents as an unusable sign-in: clear it and sign in again with the same registration.
PERMANENT = {'invalid_grant', 'invalid_refresh_token', 'token_expired', 'refresh_token_expired',
             'refresh_token_invalidated', 'refresh_token_reused'}
MAX_MESSAGES = 60
pending = {}       # state -> sign-in attempt waiting for its callback
notice = {'text': ''}   # one message for the Setup page after a sign-in attempt
cache = {'model': os.environ.get('AI_LEARNING_MODEL', ''), 'label': '', 'discovery': None}


class Problem(Exception):
    """An error with wording that is safe to show the learner."""


def read(path):
    try:
        return json.loads(path.read_text(encoding='utf8'))
    except (OSError, ValueError):
        return {}


def write(path, data):
    HOME.mkdir(mode=0o700, parents=True, exist_ok=True)
    tmp = path.with_suffix('.tmp')
    fd = os.open(str(tmp), os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w', encoding='utf8') as f:
        json.dump(data, f)
    os.replace(str(tmp), str(path))


def host():
    """This computer's opaque ID, plus one registration (client ID) for each verified ChatGPT account."""
    data = read(HOST_FILE)
    changed = False
    if not data.get('host_id'):
        data['host_id'], changed = 'urn:uuid:' + str(uuid.uuid4()), True
    if not isinstance(data.get('accounts'), dict):
        data['accounts'], changed = {}, True
    if 'client_id' in data:  # written by an earlier version, before the account was recorded with it
        data.pop('client_id')
        changed = True
    if data.get('active') not in data['accounts']:
        data['active'] = ''
    if changed:
        write(HOST_FILE, data)
    return data


def b64(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b'=').decode('ascii')


def post_form(url, fields):
    body = urllib.parse.urlencode(fields).encode('ascii')
    req = urllib.request.Request(url, data=body, headers={'Content-Type': 'application/x-www-form-urlencoded'})
    with urllib.request.urlopen(req, timeout=30) as res:
        raw = res.read()
    return json.loads(raw) if raw.strip() else {}


def unb64(part):
    return base64.urlsafe_b64decode(part + '=' * (-len(part) % 4))


def discovery():
    """OpenAI's published sign-in settings: the exact issuer, its signing keys and the revocation address."""
    if not cache['discovery']:
        with urllib.request.urlopen(AUTH + '/.well-known/openid-configuration', timeout=20) as res:
            doc = json.loads(res.read())
        if not doc.get('issuer') or not doc.get('jwks_uri'):
            raise ValueError('incomplete discovery document')
        cache['discovery'] = doc
    return cache['discovery']


SHA256_PREFIX = bytes.fromhex('3031300d060960864801650304020105000420')


def verified_claims(id_token):
    """Check the ID token's RS256 signature against the issuer's published keys, then return its claims."""
    head_part, body_part, sig_part = id_token.split('.')
    head = json.loads(unb64(head_part))
    if head.get('alg') != 'RS256':
        raise ValueError('unsupported signing algorithm')
    with urllib.request.urlopen(discovery()['jwks_uri'], timeout=20) as res:
        keys = json.loads(res.read()).get('keys', [])
    key = next((k for k in keys if k.get('kty') == 'RSA' and k.get('kid') == head.get('kid')
                and k.get('use', 'sig') == 'sig'), None)
    if key is None:
        raise ValueError('signing key not found')
    n, e = int.from_bytes(unb64(key['n']), 'big'), int.from_bytes(unb64(key['e']), 'big')
    size, sig = (n.bit_length() + 7) // 8, unb64(sig_part)
    if n.bit_length() < 2048 or len(sig) != size:
        raise ValueError('unexpected key or signature size')
    digest = hashlib.sha256((head_part + '.' + body_part).encode('ascii')).digest()
    # Rebuild the whole expected block and compare all of it, so nothing malformed can slip through.
    expected = b'\x00\x01' + b'\xff' * (size - len(SHA256_PREFIX) - len(digest) - 3) + b'\x00' + SHA256_PREFIX + digest
    if not hmac.compare_digest(pow(int.from_bytes(sig, 'big'), e, n).to_bytes(size, 'big'), expected):
        raise ValueError('signature does not match')
    return json.loads(unb64(body_part))


def account_id(subject):
    """A short label for an account that does not reveal its real identifier to the page."""
    return hashlib.sha256(('ai-learning:' + subject).encode('utf8')).hexdigest()[:16] if subject else ''


def login_url(new_account=False, chosen=''):
    """Start a sign-in. A returning sign-in reuses that account's registration and expects that account back."""
    h = host()
    if chosen:  # a saved account picked in Setup
        match = [sub for sub in h['accounts'] if account_id(sub) == chosen]
        if match:
            h['active'] = match[0]
            write(HOST_FILE, h)
    known = {} if new_account else h['accounts'].get(h['active'], {})
    state, nonce, verifier = secrets.token_urlsafe(24), secrets.token_urlsafe(24), secrets.token_urlsafe(48)
    pending.clear()
    pending[state] = {'nonce': nonce, 'verifier': verifier, 'client_id': known.get('client_id', ''),
                      'subject': h['active'] if known else '', 'issuer': known.get('issuer', '')}
    q = {'client_id': known.get('client_id') or 'dynamic_agent_client', 'ext_agent_host_id': h['host_id'],
         'response_type': 'code', 'redirect_uri': REDIRECT, 'scope': SCOPE, 'resource': RESOURCE,
         'state': state, 'nonce': nonce, 'code_challenge_method': 'S256',
         'code_challenge': b64(hashlib.sha256(verifier.encode('ascii')).digest())}
    if not known:
        q['agent_name_hint'] = 'AI Learning'
    return AUTH + '/api/accounts/authorize?' + urllib.parse.urlencode(q)


def finish_login(q):
    attempt = pending.pop(q.get('state', ''), None)
    if attempt is None:
        raise Problem('That sign-in link expired. Please try again.')
    if q.get('error'):
        raise Problem('Sign-in was cancelled. Nothing was connected.')
    client_id = attempt['client_id'] or q.get('client_id', '')
    if not client_id or not q.get('code') or (attempt['client_id'] and q.get('client_id', client_id) != client_id):
        raise Problem('Sign-in did not finish. Please try again.')
    try:
        tok = post_form(AUTH + '/api/accounts/oauth/token', {
            'grant_type': 'authorization_code', 'client_id': client_id, 'code': q['code'],
            'code_verifier': attempt['verifier'], 'redirect_uri': REDIRECT, 'resource': RESOURCE})
    except (urllib.error.URLError, ValueError, OSError):
        raise Problem('ChatGPT did not complete the sign-in. Please try again.')
    try:
        who = verified_claims(tok['id_token'])
        issuer = discovery()['issuer']
    except (KeyError, ValueError, IndexError, TypeError, urllib.error.URLError, OSError):
        raise Problem('The sign-in could not be verified, so nothing was connected. Please try again.')
    aud = who.get('aud')
    if (client_id not in (aud if isinstance(aud, list) else [aud]) or who.get('nonce') != attempt['nonce']
            or who.get('exp', 0) < time.time() or who.get('iss') != issuer or not who.get('sub')):
        raise Problem('The sign-in could not be verified, so nothing was connected. Please try again.')
    # A returning sign-in must come back as the account this registration belongs to.
    if attempt['subject'] and (who['sub'] != attempt['subject'] or who['iss'] != attempt['issuer']):
        raise Problem('You signed in with a different ChatGPT account than the one this app is set up for, so nothing '
                      'was changed. To switch, choose “Use a different ChatGPT account” in Setup.')
    # Only the token response says what was granted. The callback's own scope value is not trusted.
    scopes = str(tok.get('scope') or '').split()
    with lock:
        h = host()
        h['accounts'][who['sub']] = {'client_id': client_id, 'issuer': who['iss'], 'email': who.get('email', '')}
        h['active'] = who['sub']
        write(HOST_FILE, h)
        if PLAN_SCOPE not in scopes or not tok.get('access_token'):
            raise Problem('You signed in, but plan sharing was not allowed. In-app chat needs ChatGPT Plus or Pro, '
                          'and you need to choose “use my ChatGPT plan” when asked.')
        write(CRED_FILE, {'email': who.get('email', ''), 'issuer': who.get('iss', ''), 'subject': who.get('sub', ''),
                          'client_id': client_id, 'ext_agent_host_id': h['host_id'], 'id_token': tok['id_token'],
                          'access_token': tok['access_token'], 'refresh_token': tok.get('refresh_token', ''),
                          'token_type': tok.get('token_type', 'Bearer'), 'expires_in': tok.get('expires_in', 0),
                          'scopes': scopes, 'saved_at': int(time.time())})


def token(force=False):
    """Return a usable access token, renewing it when it is close to expiring."""
    with lock:
        c = read(CRED_FILE)
        if not c.get('access_token'):
            raise Problem('ChatGPT is not connected. Open Setup to sign in.')
        fresh = c.get('saved_at', 0) + int(c.get('expires_in') or 0) - 90 > time.time()
        if fresh and not force:
            return c['access_token']
        if not c.get('refresh_token'):
            raise Problem('Your ChatGPT sign-in expired. Open Setup to sign in again.')
        try:
            tok = post_form(AUTH + '/api/accounts/oauth/token', {
                'grant_type': 'refresh_token', 'client_id': c['client_id'],
                'refresh_token': c['refresh_token'], 'resource': RESOURCE})
        except urllib.error.HTTPError as e:
            try:
                reason = json.loads(e.read()).get('error', '')
            except (ValueError, OSError, AttributeError):
                reason = ''
            if reason in PERMANENT:
                forget()
                raise Problem('Your ChatGPT sign-in expired. Open Setup to sign in again.')
            if reason == 'invalid_client':  # the registration itself is no longer accepted
                forget()
                h = host()
                h['accounts'].pop(c.get('subject', ''), None)
                h['active'] = ''
                write(HOST_FILE, h)
                raise Problem('This app’s registration with ChatGPT is no longer valid. Open Setup to sign in again.')
            raise Problem('ChatGPT could not renew your sign-in just now. Try again in a minute.')
        except (urllib.error.URLError, ValueError, OSError):
            raise Problem('ChatGPT could not be reached. Check your internet connection.')
        c.update({'access_token': tok['access_token'], 'expires_in': tok.get('expires_in', 0),
                  'saved_at': int(time.time())})
        if tok.get('refresh_token'):
            c['refresh_token'] = tok['refresh_token']
        if tok.get('scope'):
            c['scopes'] = tok['scope'].split()
            if PLAN_SCOPE not in c['scopes']:  # plan sharing was withdrawn
                forget()
                raise Problem('This app is no longer allowed to use your ChatGPT plan. Open Setup to sign in again.')
        write(CRED_FILE, c)
        return c['access_token']


def forget():
    """Remove the saved sign-in from this computer. Returns True when it is really gone."""
    try:
        CRED_FILE.unlink()
    except FileNotFoundError:
        pass
    except OSError:
        return False
    return not CRED_FILE.exists()


def model(access):
    if not cache['model']:
        req = urllib.request.Request(API + '/models', headers={'Authorization': 'Bearer ' + access})
        with urllib.request.urlopen(req, timeout=30) as res:
            listed = [m for m in json.loads(res.read()).get('models', []) if m.get('visibility') == 'list']
        if not listed:
            raise Problem('No ChatGPT model is available to this account right now.')
        cache['model'], cache['label'] = listed[0]['slug'], listed[0].get('display_name') or listed[0]['slug']
    return cache['model']


def explain(err):
    """Turn an HTTP error from OpenAI into a sentence for the learner."""
    try:
        detail = json.loads(err.read()).get('error', {})
    except (ValueError, OSError, AttributeError):
        detail = {}
    code = detail.get('code', '') if isinstance(detail, dict) else ''
    if code in LIMITS:
        return LIMITS[code]
    if err.code == 429:
        return 'ChatGPT is busy or your plan limit was reached. Try again in a little while.'
    return 'ChatGPT could not answer (error %d). Try again, or use the sample reply.' % err.code


def chat(messages, send):
    """Stream one reply. `send` receives small dicts: {'delta': text}, {'done': True} or {'error': text}."""
    body, epoch = None, session['epoch']
    for attempt in (0, 1):
        access = token(force=attempt == 1)
        payload = json.dumps({'model': model(access), 'instructions': INSTRUCTIONS, 'input': messages,
                              'store': False, 'stream': True}).encode('utf8')
        req = urllib.request.Request(API + '/responses', data=payload, headers={
            'Authorization': 'Bearer ' + access, 'Content-Type': 'application/json', 'Accept': 'text/event-stream'})
        try:
            body = urllib.request.urlopen(req, timeout=120)
            send({'model': cache['label'] or cache['model']})
            break
        except urllib.error.HTTPError as e:
            if e.code == 401 and attempt == 0:
                continue
            raise Problem(explain(e))
    with body:
        for raw in body:
            if session['epoch'] != epoch:
                raise Problem('ChatGPT was disconnected, so this reply was stopped.')
            line = raw.decode('utf8', 'replace').strip()
            if not line.startswith('data:'):
                continue
            try:
                event = json.loads(line[5:])
            except ValueError:
                continue
            kind = event.get('type', '')
            if kind == 'response.output_text.delta':
                send({'delta': event.get('delta', '')})
            elif kind == 'response.completed':
                send({'done': True})
                return
            elif kind in ('response.failed', 'response.incomplete', 'error'):
                err = (event.get('response') or {}).get('error') or event.get('error') or event
                code = err.get('code', '') if isinstance(err, dict) else ''
                raise Problem(LIMITS.get(code, 'ChatGPT stopped before finishing. Try again, or use the sample reply.'))
    raise Problem('The connection closed before ChatGPT finished. Try again.')


def sign_out():
    """Ask OpenAI to revoke the sign-in, then remove it here. Reports each result separately."""
    with lock:
        session['epoch'] += 1
        c = read(CRED_FILE)
        revoked = True
        if c.get('refresh_token'):
            revoked = False
            for wait in (0, 2):  # one retry
                time.sleep(wait)
                try:
                    post_form(discovery()['revocation_endpoint'], {'token': c['refresh_token'],
                              'token_type_hint': 'refresh_token', 'client_id': c['client_id']})
                    revoked = True
                    break
                except (KeyError, urllib.error.URLError, ValueError, OSError):
                    continue
        return {'revoked': revoked, 'removed': forget()}


def site():
    """Find the course next to this program: one packaged HTML file, or the project's dist folder."""
    here = Path(__file__).resolve().parent.parent
    single = here / 'AI-Learning-Mariah.html'
    if single.is_file():
        return single, None
    if (here / 'dist' / 'index.html').is_file():
        return None, (here / 'dist').resolve()
    sys.exit('Could not find AI-Learning-Mariah.html next to the plus-chat folder.')


SINGLE, FOLDER = None, None


class Handler(BaseHTTPRequestHandler):
    server_version = 'AILearning'

    def log_message(self, *args):  # keep tokens and chats out of the terminal
        pass

    def reply(self, code, body=b'', kind='application/json', extra=()):
        self.send_response(code)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        for k, v in extra:
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def json(self, data, code=200):
        self.reply(code, json.dumps(data).encode('utf8'))

    def local(self):
        """Refuse requests that reach this port under another name, as other websites would."""
        return self.headers.get('Host') == '127.0.0.1:%d' % PORT

    def trusted(self):
        return self.local() and self.headers.get(HEADER) == '1' and self.headers.get('Origin', ORIGIN) == ORIGIN

    def do_GET(self):
        url = urllib.parse.urlparse(self.path)
        if not self.local():
            return self.reply(403)
        if url.path == '/plus/status':
            if not self.trusted():
                return self.reply(403)
            c = read(CRED_FILE)
            text, notice['text'] = notice['text'], ''
            h = host()
            return self.json({'helper': True, 'connected': bool(c.get('access_token')), 'email': c.get('email', ''),
                              'account': account_id(c.get('subject', '')) if c.get('access_token') else '',
                              'accounts': [{'id': account_id(sub), 'email': a.get('email', '')}
                                           for sub, a in h['accounts'].items()],
                              'known': bool(h['active']), 'notice': text})
        if url.path == '/plus/login':
            if read(CRED_FILE).get('access_token'):  # already connected: disconnect first
                return self.reply(302, extra=[('Location', '/#setup')])
            q = {k: v[0] for k, v in urllib.parse.parse_qs(url.query).items()}
            return self.reply(302, extra=[('Location', login_url(new_account=q.get('new') == '1',
                                                                   chosen=q.get('account', '')))])
        if url.path == '/auth/callback':
            q = {k: v[0] for k, v in urllib.parse.parse_qs(url.query).items()}
            try:
                finish_login(q)
                notice['text'] = 'connected'
            except Problem as e:
                notice['text'] = str(e)
            return self.reply(302, extra=[('Location', '/#setup')])
        self.static(url.path)

    def static(self, path):
        if SINGLE:
            target = SINGLE if path in ('/', '/index.html') else None
        else:
            target = (FOLDER / urllib.parse.unquote(path).lstrip('/')).resolve()
            if target.is_dir():
                target = target / 'index.html'
            if FOLDER not in target.parents or not target.is_file():
                target = None
        if target is None:
            return self.reply(404, b'Not found', 'text/plain; charset=utf-8')
        self.reply(200, target.read_bytes(), TYPES.get(target.suffix, 'application/octet-stream'))

    def do_POST(self):
        if not self.trusted():
            return self.reply(403)
        if self.path == '/plus/logout':
            return self.json(sign_out())
        if self.path != '/plus/chat':
            return self.reply(404)
        try:
            size = int(self.headers.get('Content-Length') or 0)
            data = json.loads(self.rfile.read(size)) if 0 < size <= 400000 else {}
            messages = [{'role': m['role'], 'content': m['content']} for m in data.get('messages', [])
                        if m.get('role') in ('user', 'assistant') and isinstance(m.get('content'), str) and m['content'].strip()]
        except (ValueError, KeyError, TypeError, AttributeError):
            messages = []
        # The page says which sign-in its saved chat belongs to. A chat from another sign-in is not sent.
        if data.get('account') != account_id(read(CRED_FILE).get('subject', '')):
            return self.json({'error': 'The sign-in changed, so this chat was not sent. Reload the page.'}, 409)
        if len(messages) > MAX_MESSAGES:
            return self.json({'error': 'This chat has reached its length limit. Clear the chat to keep going.'}, 400)
        if not messages or messages[-1]['role'] != 'user':
            return self.json({'error': 'Write a message first.'}, 400)
        # One JSON object per line, sent as the reply arrives.
        self.send_response(200)
        self.send_header('Content-Type', 'application/x-ndjson; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()

        def send(item):
            self.wfile.write((json.dumps(item) + '\n').encode('utf8'))
            self.wfile.flush()
        try:
            chat(messages, send)
        except Problem as e:
            send({'error': str(e)})
        except (urllib.error.URLError, OSError, ValueError):
            try:
                send({'error': 'ChatGPT could not be reached. Check your internet connection.'})
            except OSError:
                pass


def main():
    global SINGLE, FOLDER
    SINGLE, FOLDER = site()
    try:
        server = ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
    except OSError:
        # Something is on the port. Open the browser only if it answers as this helper.
        try:
            probe = urllib.request.Request(ORIGIN + '/plus/status', headers={HEADER: '1'})
            with urllib.request.urlopen(probe, timeout=5) as res:
                running = json.loads(res.read()).get('helper') is True
        except (urllib.error.URLError, ValueError, OSError):
            running = False
        if not running:
            sys.exit('Another program is using port %d, so AI Learning could not start. Close it and try again.' % PORT)
        print('AI Learning is already running. Opening it in your browser.')
        webbrowser.open(ORIGIN + '/')
        return
    print('AI Learning is running at %s\nKeep this window open while you study. Press Control-C to stop.' % ORIGIN)
    if not os.environ.get('AI_LEARNING_NO_BROWSER'):
        webbrowser.open(ORIGIN + '/')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nStopped. Your progress is saved in the browser.')


if __name__ == '__main__':
    main()
