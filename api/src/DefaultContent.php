<?php
/**
 * Default seed content shared by the PHP API.
 * Mirrors src/data/defaultContent.json so frontend offline fallback matches.
 */

class DefaultContent
{
    public static function get(): array
    {
        $jsonPath = dirname(__DIR__, 2) . '/src/data/defaultContent.json';
        if (is_file($jsonPath)) {
            $decoded = json_decode((string) file_get_contents($jsonPath), true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }

        return [
            'brand' => [
                'name' => 'Ormen Lange Digital',
                'tagline' => 'Fast, modern web experiences built for growth.',
                'email' => 'hello@ormenlangedigital.example',
                'phone' => '+1 (555) 234-5678',
                'location' => 'Portland, OR & Remote',
                'hours' => 'Mon–Fri, 9:00 AM – 5:30 PM',
                'footerCredit' => 'Crafted with Ormen Lange Template',
            ],
            'seo' => [
                'siteUrl' => 'https://www.yourdomain.com',
                'defaultTitle' => 'Ormen Lange Digital — Modern Web & App Studio',
                'defaultDescription' => 'A fast, accessible, client-ready React and PHP web template built for Lighthouse performance and effortless customization.',
                'keywords' => 'web design, react template, lighthouse, modern website, digital studio',
                'ogImage' => 'https://www.yourdomain.com/social-preview.jpg',
                'twitterHandle' => '@ormenlangedigital',
            ],
            'theme' => [
                'light' => [
                    'primary' => '#2563eb',
                    'primaryHover' => '#1d4ed8',
                    'accent' => '#f59e0b',
                    'bg' => '#f8fafc',
                    'surface' => '#ffffff',
                    'surfaceAlt' => '#f1f5f9',
                    'text' => '#0f172a',
                    'textMuted' => '#475569',
                    'border' => '#e2e8f0',
                ],
                'dark' => [
                    'primary' => '#60a5fa',
                    'primaryHover' => '#3b82f6',
                    'accent' => '#fbbf24',
                    'bg' => '#0b1120',
                    'surface' => '#111827',
                    'surfaceAlt' => '#1e293b',
                    'text' => '#f8fafc',
                    'textMuted' => '#94a3b8',
                    'border' => '#334155',
                ],
            ],
            'home' => [
                'badge' => 'Client-Ready Starter Template',
                'heroTitle' => 'Digital experiences that look sharp and load instantly.',
                'heroSubtitle' => 'We design and engineer responsive websites, web apps, and editorial platforms that turn visitors into customers on every screen.',
                'primaryCta' => 'Start a Project',
                'secondaryCta' => 'Explore Our Work',
                'heroImage' => '',
                'stats' => [
                    ['value' => '99+', 'label' => 'Target Lighthouse Score'],
                    ['value' => '< 1s', 'label' => 'First Contentful Paint'],
                    ['value' => '24/7', 'label' => 'Editable via Admin CMS'],
                ],
                'featuresTitle' => 'Built for speed, clarity, and effortless updates',
                'featuresSubtitle' => 'Everything a modern business site needs out of the box—clean code, full SEO, dark mode, and a lightweight PHP backend.',
                'features' => [
                    ['title' => 'Performance First', 'description' => 'Lazy-loaded admin code, semantic markup, and automatic WebP image optimization keep every page snappy.'],
                    ['title' => 'Built-In SEO & OG Tags', 'description' => 'Dynamic page titles, Open Graph metadata, canonical URLs, JSON-LD schema, and HTML/XML sitemaps come standard.'],
                    ['title' => 'Client-Friendly Admin', 'description' => 'Customize colors, edit copy, upload optimized images, and reply to contact leads—all without touching code.'],
                    ['title' => 'Dark Mode Ready', 'description' => 'Adaptive light and dark color tokens with zero-flash persistence ensure crisp contrast day or night.'],
                ],
                'galleryTitle' => 'Recent Demo Showcase',
                'gallerySubtitle' => 'Swap these placeholders anytime using the built-in image optimizer inside the Admin Dashboard.',
                'ctaTitle' => 'Ready to launch your next site?',
                'ctaSubtitle' => 'Clone the template, plug in your client’s brand colors and copy, and ship a polished web experience in hours.',
                'ctaButton' => 'Get in Touch',
            ],
            'about' => [
                'heroTitle' => 'We believe great web software should feel simple.',
                'heroSubtitle' => 'Ormen Lange Digital is a fictional studio showcased inside this template. Replace these details with your client’s story, mission, and team.',
                'missionTitle' => 'Our Mission',
                'missionBody' => 'Most business websites are either bloated page builders or brittle one-offs. We combine the speed of modern React with a pragmatic PHP API so teams get lasting performance and total control.',
                'values' => [
                    ['title' => 'Clarity Over Clutter', 'description' => 'Every layout guides visitors cleanly toward the action that matters most.'],
                    ['title' => 'Accessible by Default', 'description' => 'Keyboard navigation, semantic landmarks, and high-contrast palettes come built in.'],
                    ['title' => 'Easy Ownership', 'description' => 'SQLite zero-config storage and straightforward code make handoffs painless.'],
                ],
                'team' => [
                    ['name' => 'Alex Lindholm', 'role' => 'Design Director', 'bio' => 'Leads visual systems, typography, and mobile-first user experiences.'],
                    ['name' => 'Maya Patel', 'role' => 'Lead Engineer', 'bio' => 'Architects fast React frontends and secure, maintainable PHP APIs.'],
                    ['name' => 'Samir Haddad', 'role' => 'Strategy & SEO', 'bio' => 'Ensures every launch hits Core Web Vitals, structured data, and conversion goals.'],
                ],
            ],
            'contact' => [
                'heroTitle' => 'Let’s build something remarkable together.',
                'heroSubtitle' => 'Have a project in mind, a question about this template, or need a custom web app? Send a message and we’ll respond promptly.',
                'responseNote' => 'Typical response time: within 1 business day.',
            ],
            'images' => [],
        ];
    }
}
