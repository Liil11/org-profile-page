'use client'
import { quickLinks } from '../data/landing'
import { QuickLinkIcon } from './Home'


export function Layanan(){
    console.log(quickLinks)
    return(
        <>
        {/* QUICK LINKS / LAYANAN UTAMA */}
        <body>
            <div className='container'>
                <section id="layanan" className="landing-section">
                    <h2 className="section-heading">QUICK LINKS / LAYANAN UTAMA</h2>
                    <div className="quick-links-grid">
                        {quickLinks.map((item) => {
                        const cardContent = (
                            <>
                            <div className="quick-link-head">
                                <span className="quick-link-icon">
                                <QuickLinkIcon kind={item.icon} />
                                </span>
                                <h3 className="quick-link-title">{item.title}</h3>
                            </div>
                            <p className="quick-link-desc">{item.description}</p>
                            </>
                        );

                        if (item.external) {
                            return (
                            <a
                                key={item.id}
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="quick-link-card"
                            >
                                {cardContent}
                            </a>
                            );
                        }

                        return (
                            <a key={item.id} href={item.href} className="quick-link-card">
                            {cardContent}
                            </a>
                        );
                        })}
                    </div>
                </section>
            </div>
        </body>

        </>
    )
}