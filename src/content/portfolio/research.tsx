import React, { useState, useEffect, useRef } from 'react';
import { FiMaximize2, FiPlay, FiX } from 'react-icons/fi';
import '../css/Research.css';

interface PublicationPreview {
    image: string;
    alt: string;
    caption: string;
    video?: string;
    poster?: string;
}

interface Publication {
    title: string;
    venue: string;
    status: string;
    date: string;
    authors: string;
    description: string;
    arxiv: string;
    tags: string[];
    preview?: PublicationPreview;
}

interface ResearchData {
    publications: Publication[];
}

const mediaPath = `${import.meta.env.BASE_URL}img/research/`;

const Research: React.FC = () => {
    const [data, setData] = useState<ResearchData>({ publications: [] });
    const [isVisible, setIsVisible] = useState(false);
    const [activePreview, setActivePreview] = useState<{ title: string; media: PublicationPreview } | null>(null);
    const previewDialog = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        import('./research.json')
            .then((content) => setData(content.default))
            .catch((error) => console.error('Failed to load research.json:', error));
    }, []);

    useEffect(() => {
        setTimeout(() => setIsVisible(true), 200);
    }, []);

    useEffect(() => {
        if (activePreview && !previewDialog.current?.open) {
            previewDialog.current?.showModal();
        }
    }, [activePreview]);

    function closePreview() {
        previewDialog.current?.close();
        setActivePreview(null);
    }

    return (
        <div className={`research-container ${isVisible ? 'visible' : ''}`}>
            <h1 className="page-title">Research</h1>
            <p className="page-blurb">Published and ongoing work in machine learning.</p>
            <div className="research-grid">
                {data.publications.map(({ preview, ...pub }) => (
                    <article key={pub.title} className="pub-card">
                        {preview && (
                            <button
                                type="button"
                                className={`pub-preview${preview.video ? ' pub-preview--video' : ''}`}
                                aria-label={`${preview.video ? 'Watch video' : 'Enlarge figure'} for ${pub.title}`}
                                aria-haspopup="dialog"
                                onClick={() => setActivePreview({ title: pub.title, media: preview })}
                            >
                                <img src={mediaPath + preview.image} alt="" loading="lazy" />
                                <span className="pub-preview-icon" aria-hidden="true">
                                    {preview.video ? <FiPlay /> : <FiMaximize2 />}
                                </span>
                            </button>
                        )}
                        <div className="pub-badges">
                            <span className="pub-venue">{pub.venue}</span>
                            <span className={`pub-status pub-status--${pub.status.toLowerCase().replace(' ', '-')}`}>
                                {pub.status}
                            </span>
                        </div>

                        <h2 className="pub-title">
                            {pub.arxiv ? (
                                <a href={pub.arxiv} target="_blank" rel="noopener noreferrer" className="pub-title-link">
                                    {pub.title}
                                </a>
                            ) : pub.title}
                        </h2>

                        <p className="pub-meta">
                            {pub.authors.split(', ').map((author, index) => (
                                <React.Fragment key={author}>
                                    {index > 0 && ', '}
                                    {author === 'Alexander Lu' ? <strong>{author}</strong> : author}
                                </React.Fragment>
                            ))}
                            {' '}&middot; {pub.date}
                        </p>

                        <p className="pub-description">{pub.description}</p>

                        {pub.tags.length > 0 && (
                            <div className="pub-tags">
                                {pub.tags.map((tag, i) => (
                                    <span key={i} className="pub-tag">{tag}</span>
                                ))}
                            </div>
                        )}

                        {pub.arxiv && (
                            <a href={pub.arxiv} target="_blank" rel="noopener noreferrer" className="pub-arxiv-link">
                                ↗ arXiv
                            </a>
                        )}
                    </article>
                ))}
            </div>
            <dialog
                className="pub-dialog"
                ref={previewDialog}
                aria-labelledby="pub-dialog-title"
                onCancel={(event) => {
                    event.preventDefault();
                    closePreview();
                }}
                onClick={(event) => {
                    if (event.target === event.currentTarget) closePreview();
                }}
            >
                {activePreview && (
                    <div className="pub-dialog-content">
                        <div className="pub-dialog-header">
                            <h2 id="pub-dialog-title">{activePreview.title}</h2>
                            <button type="button" aria-label="Close preview" onClick={closePreview}>
                                <FiX aria-hidden="true" />
                            </button>
                        </div>
                        {activePreview.media.video ? (
                            <video
                                aria-label={`Video for ${activePreview.title}`}
                                src={mediaPath + activePreview.media.video}
                                poster={activePreview.media.poster && mediaPath + activePreview.media.poster}
                                controls
                                playsInline
                                preload="none"
                            />
                        ) : (
                            <img src={mediaPath + activePreview.media.image} alt={activePreview.media.alt} />
                        )}
                        <p>{activePreview.media.caption}</p>
                    </div>
                )}
            </dialog>
        </div>
    );
};

export default Research;
