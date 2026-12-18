import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { FiArrowRight, FiCheck, FiCopy, FiLink } from 'react-icons/fi';
import '../css/UrlShortener.css';

const brandedLinkBase = 'https://www.alexlu.us/s/';
const providerLinkPattern = /^https:\/\/is\.gd\/([A-Za-z0-9_]{5,30})$/;

function parseDestination(value: string) {
    const input = value.trim();
    if (!/^https?:\/\//i.test(input)) return null;

    try {
        const url = new URL(input);
        return url.username || url.password ? null : url.href;
    } catch {
        return null;
    }
}

export default function UrlShortener() {
    const [destination, setDestination] = useState('');
    const [shortUrl, setShortUrl] = useState('');
    const [error, setError] = useState('');
    const [pending, setPending] = useState(false);
    const [copyStatus, setCopyStatus] = useState('');
    const outputRef = useRef<HTMLInputElement>(null);

    async function shorten(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending || shortUrl) return;

        const url = parseDestination(destination);
        if (!url) {
            setError('Enter a valid URL that starts with https:// or http://.');
            return;
        }

        setError('');
        setPending(true);

        try {
            const response = await fetch('https://is.gd/create.php', {
                method: 'POST',
                body: new URLSearchParams({ format: 'json', url }),
                signal: AbortSignal.timeout(12000),
                referrerPolicy: 'no-referrer',
            });
            const result: { shorturl?: string; errorcode?: number } = await response.json();
            const match = typeof result.shorturl === 'string' ? providerLinkPattern.exec(result.shorturl) : null;

            if (result.errorcode === 3 || response.status === 429) {
                setError('Too many requests. Wait a minute and try again.');
            } else if (result.errorcode === 1) {
                setError('is.gd could not shorten that URL. Check the address or try another link.');
            } else if (response.ok && match) {
                setShortUrl(brandedLinkBase + match[1]);
            } else {
                setError('The shortening service is unavailable. Try again in a moment.');
            }
        } catch {
            setError('Could not reach the shortening service. Try again in a moment.');
        } finally {
            setPending(false);
        }
    }

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(shortUrl);
            setCopyStatus('Copied to clipboard.');
        } catch {
            outputRef.current?.focus();
            outputRef.current?.select();
            setCopyStatus('Link selected. Use your device’s copy command.');
        }
    }

    return (
        <section className="url-shortener" aria-labelledby="url-shortener-title">
            <div className="shortener-heading">
                <FiLink aria-hidden="true" />
                <h1 id="url-shortener-title">URL Shortener</h1>
                <p>Turn a long URL into a link you can share.</p>
            </div>

            <form className="shortener-form" onSubmit={shorten} noValidate>
                <label htmlFor="shortener-destination">Destination URL</label>
                <div className="shortener-row">
                    <input
                        id="shortener-destination"
                        type="url"
                        required
                        autoComplete="url"
                        placeholder="https://example.com/your-long-link"
                        value={destination}
                        disabled={pending}
                        aria-invalid={Boolean(error) && !parseDestination(destination)}
                        aria-describedby={error ? 'shortener-error shortener-provider' : 'shortener-provider'}
                        onChange={(event) => {
                            setDestination(event.target.value);
                            setShortUrl('');
                            setError('');
                            setCopyStatus('');
                        }}
                    />
                    <button type="submit" disabled={pending || Boolean(shortUrl)}>
                        {pending ? 'Shortening…' : 'Shorten URL'}
                        <FiArrowRight aria-hidden="true" />
                    </button>
                </div>
                <p id="shortener-provider" className="shortener-note">Links use alexlu.us and redirect through is.gd, which receives the destination URL.</p>
                {error && <p id="shortener-error" className="shortener-error" role="alert">{error}</p>}
            </form>

            {shortUrl && (
                <div className="shortener-result">
                    <label htmlFor="shortener-output">Short link</label>
                    <div className="shortener-row">
                        <input id="shortener-output" ref={outputRef} value={shortUrl} readOnly />
                        <button type="button" onClick={copyLink}>
                            {copyStatus === 'Copied to clipboard.' ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                            Copy link
                        </button>
                    </div>
                </div>
            )}
            <p className="shortener-note shortener-status" role="status">
                {copyStatus || (shortUrl ? 'Short link ready.' : pending ? 'Creating your short link…' : '')}
            </p>
        </section>
    );
}
