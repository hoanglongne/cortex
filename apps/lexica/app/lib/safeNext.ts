/** Only a path inside the app (no "//host", no "/\\host"), so a sign-in link cannot send someone elsewhere. */
export function safeNext(raw: string | null): string {
    return raw && raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/\\') ? raw : '/';
}
