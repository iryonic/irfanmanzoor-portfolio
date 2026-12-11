<?php

namespace Database\Seeders;

use App\Models\Experience;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PortfolioSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'hire.iry@gmail.com'],
            [
                'name' => 'Irfan Manzoor',
                'password' => Hash::make('IrfanAdmin@2026'),
                'is_admin' => true,
            ]
        );

        PortfolioProfile::updateOrCreate(
            ['id' => 1],
            [
                'full_name' => 'Irfan Manzoor',
                'brand_mark' => 'irfan.dev',
                'headline' => 'Full Stack Web Developer',
                'hero_title' => 'Engineering reliable web systems from schema to screen',
                'hero_poster_text' => 'Irfan Manzoor',
                'about_image_url' => 'builtin:about_primary',
                'about_hover_image_url' => 'builtin:about_hover',
                'hero_subtitle' => 'PHP, Laravel, MySQL, React, and Tailwind CSS — crafted from relational schema to live production.',
                'availability_label' => 'Available for freelance & full-time engineering',
                'is_available' => true,
                'bio' => 'Full Stack Web Developer with hands-on experience building and deploying responsive business websites, e-commerce platforms, management systems, and custom web applications. Proficient in PHP, Laravel, MySQL, JavaScript, React, Tailwind CSS, REST APIs, authentication, and database management — focused on clean MVC architecture, production stability, and practical user experience.',
                'email' => 'hire.iry@gmail.com',
                'phone' => '+91 6006801960',
                'location' => 'Hyderpora, Jammu and Kashmir',
                'github_url' => 'https://github.com',
                'linkedin_url' => 'https://linkedin.com',
                'website_url' => null,
                'social_links' => [
                    [
                        'id' => 'social-github',
                        'platform' => 'github',
                        'label' => 'GitHub',
                        'url' => 'https://github.com',
                    ],
                    [
                        'id' => 'social-linkedin',
                        'platform' => 'linkedin',
                        'label' => 'LinkedIn',
                        'url' => 'https://linkedin.com',
                    ],
                ],
                'resume_url' => null,
                'languages' => ['English', 'Urdu', 'Kashmiri'],
                'hero_model_type' => 'depth_rig',
                'hero_glb_url' => null,
                'hero_poses' => [
                    [
                        'id' => 'studio',
                        'label' => 'Studio Front',
                        'caption' => 'Full-Stack Architecture',
                        'poster_text' => 'Irfan Manzoor',
                        'hero_heading' => "Hello,\nI'm Irfan",
                        'hero_lines' => [
                            'Full Stack Web Developer',
                            'PHP & Laravel Architecture',
                            'MySQL & REST APIs',
                            'React & Interactive UI',
                        ],
                        'image_url' => 'builtin:studio',
                        'depth_url' => 'builtin:studio_depth',
                        'normal_url' => 'builtin:studio_normal',
                    ],
                    [
                        'id' => 'hood',
                        'label' => 'Hood Mode',
                        'caption' => 'Deep Systems & APIs',
                        'poster_text' => 'Full Stack',
                        'hero_heading' => "3+ Years\nBuilding",
                        'hero_lines' => [
                            'BCA Honors · Computer Science',
                            'Amar Singh College, Srinagar',
                            'Shipping Web Systems Since 2023',
                            'E-Commerce, Billing & SaaS Apps',
                        ],
                        'image_url' => 'builtin:hood',
                        'depth_url' => 'builtin:hood_depth',
                        'normal_url' => 'builtin:hood_normal',
                    ],
                    [
                        'id' => 'street',
                        'label' => 'Street 3/4',
                        'caption' => 'Frontend & Motion Craft',
                        'poster_text' => 'Kashmir',
                        'hero_heading' => "Based From\nKashmir",
                        'hero_lines' => [
                            'Hyderpora, Jammu & Kashmir',
                            'English, Urdu & Kashmiri',
                            'Available Remote & Full-Time',
                            'From Schema to Live Production',
                        ],
                        'image_url' => 'builtin:street',
                        'depth_url' => 'builtin:street_depth',
                        'normal_url' => 'builtin:street_normal',
                    ],
                ],
                'meta_title' => 'Irfan Manzoor — Full Stack Web Developer',
                'meta_description' => 'Portfolio of Irfan Manzoor, Full Stack Web Developer specializing in Laravel, PHP, MySQL, React, and Tailwind CSS.',
            ]
        );

        $projects = [
            [
                'title' => 'Al Barr Foods',
                'slug' => 'al-barr-foods',
                'tagline' => 'Collaborative full-stack e-commerce storefront and catalog backend',
                'category' => 'E-Commerce',
                'role' => 'Full Stack Developer',
                'year' => '2026',
                'summary' => 'Collaborated as a Full Stack Developer to build and enhance a responsive e-commerce platform using Laravel, PHP, MySQL, JavaScript, and Tailwind CSS with structured product and category management.',
                'challenge' => 'Needed responsive product browsing across mobile and desktop paired with reliable admin catalog and category workflows.',
                'solution' => 'Implemented modular Laravel controllers and MySQL schemas for products and categories alongside responsive Tailwind product views and collaborative debugging.',
                'highlights' => [
                    'Responsive product pages tuned for mobile and desktop viewports',
                    'Database-driven product and category management backend',
                    'Collaborative debugging, feature delivery, and usability refinement',
                ],
                'tech_stack' => ['Laravel', 'PHP', 'MySQL', 'JavaScript', 'Tailwind CSS'],
                'live_url' => 'https://albarrfoods.com',
                'github_url' => null,
                'accent_tone' => '#D95D39',
                'featured' => true,
                'is_published' => true,
                'sort_order' => 1,
            ],
            [
                'title' => 'Driyum',
                'slug' => 'driyum',
                'tagline' => 'Full-stack e-commerce platform with administrative catalog dashboard',
                'category' => 'E-Commerce',
                'role' => 'Full Stack Developer',
                'year' => '2026',
                'summary' => 'Developed a complete e-commerce web application following Laravel MVC architecture, integrating product and category CRUD, admin controls, and responsive shopping screens.',
                'challenge' => 'Deliver a unified codebase connecting customer-facing product discovery with an efficient administrative management workflow.',
                'solution' => 'Structured clean Laravel MVC models and relational MySQL tables supporting category filtering, product detail pages, and dashboard administration.',
                'highlights' => [
                    'End-to-end Laravel MVC architecture with relational MySQL storage',
                    'Admin dashboard for product and category lifecycle management',
                    'Consistent layout across desktop, tablet, and mobile devices',
                ],
                'tech_stack' => ['Laravel', 'PHP', 'MySQL', 'JavaScript', 'Tailwind CSS', 'Git'],
                'live_url' => 'https://driyum.com',
                'github_url' => null,
                'accent_tone' => '#B84A27',
                'featured' => true,
                'is_published' => true,
                'sort_order' => 2,
            ],
            [
                'title' => 'DairyMilk',
                'slug' => 'dairymilk',
                'tagline' => 'Vendor operations and automated monthly dairy billing system',
                'category' => 'Business System',
                'role' => 'Full Stack Developer',
                'year' => '2025',
                'summary' => 'Built a practical business management and billing system for milk vendors to track customers, daily deliveries, custom rates, transactions, and automated monthly invoices.',
                'challenge' => 'Manual paper registers caused daily delivery tracking errors and tedious end-of-month billing calculations across varying customer milk rates.',
                'solution' => 'Engineered database-driven daily delivery logging and automated monthly billing calculators inside a mobile-friendly Laravel + Tailwind dashboard.',
                'highlights' => [
                    'Automated monthly bill calculation from daily delivery logs and customer rates',
                    'Customer ledger, transaction history, and delivery tracking workflows',
                    'Practical, fast dashboard built for daily vendor operations on mobile',
                ],
                'tech_stack' => ['Laravel', 'PHP', 'MySQL', 'JavaScript', 'Tailwind CSS'],
                'live_url' => null,
                'github_url' => null,
                'accent_tone' => '#2E6F5E',
                'featured' => true,
                'is_published' => true,
                'sort_order' => 3,
            ],
            [
                'title' => 'Zubi Tours',
                'slug' => 'zubi-tours',
                'tagline' => 'Production travel and tour booking showcase website',
                'category' => 'Tourism',
                'role' => 'Full Stack Developer',
                'year' => '2024',
                'summary' => 'Designed, developed, and maintained a live travel and tourism platform presenting curated tour packages, regional destinations, and inquiry workflows.',
                'challenge' => 'Present rich destination itineraries clearly on mobile devices while enabling straightforward dynamic updates for tour packages.',
                'solution' => 'Built database-backed package management in PHP and Laravel with responsive Tailwind layouts and ongoing production maintenance.',
                'highlights' => [
                    'Live production deployment with ongoing maintenance and debugging',
                    'Dynamic tour package and destination presentation powered by PHP & Laravel',
                    'Cross-device usability optimization for travelers on mobile connections',
                ],
                'tech_stack' => ['PHP', 'Laravel', 'HTML5', 'CSS3', 'JavaScript', 'Tailwind CSS'],
                'live_url' => 'https://zubitours.com',
                'github_url' => null,
                'accent_tone' => '#2F5D8C',
                'featured' => true,
                'is_published' => true,
                'sort_order' => 4,
            ],
            [
                'title' => 'BeetleSystem',
                'slug' => 'beetlesystem',
                'tagline' => 'Corporate web presence for a software and web development studio',
                'category' => 'Corporate',
                'role' => 'Web Developer',
                'year' => '2025',
                'summary' => 'Crafted a crisp corporate website communicating software engineering services, technical capabilities, and client engagement channels.',
                'challenge' => 'Establish clear service positioning and visual credibility across desktop and mobile without heavy clutter.',
                'solution' => 'Developed modular responsive sections with deliberate typographic hierarchy and fast-loading frontend assets.',
                'highlights' => [
                    'Clear service architecture and structured company profile',
                    'Responsive multi-breakpoint grid with accessible contrast',
                    'Lightweight frontend build optimized for quick initial load',
                ],
                'tech_stack' => ['HTML5', 'CSS3', 'JavaScript', 'Tailwind CSS', 'PHP'],
                'live_url' => null,
                'github_url' => null,
                'accent_tone' => '#4A5568',
                'featured' => false,
                'is_published' => true,
                'sort_order' => 5,
            ],
            [
                'title' => 'DrawGuess',
                'slug' => 'drawguess',
                'tagline' => 'Interactive browser-based real-time drawing and guessing game',
                'category' => 'Interactive App',
                'role' => 'Full Stack Developer',
                'year' => '2025',
                'summary' => 'Interactive multiplayer browser scribble game featuring HTML5 canvas drawing tools, live word guessing rounds, and responsive room interaction.',
                'challenge' => 'Keep canvas strokes, timer state, and guess validation responsive across different browser viewport sizes.',
                'solution' => 'Built interactive DOM/Canvas stroke handling in JavaScript paired with clean game-state logic and responsive round controls.',
                'highlights' => [
                    'Interactive browser drawing canvas with color and brush controls',
                    'Real-time round progression, word prompts, and guess scoring',
                    'Responsive game controls tailored for desktop and touch screens',
                ],
                'tech_stack' => ['JavaScript', 'HTML5 Canvas', 'CSS3', 'REST APIs', 'PHP'],
                'live_url' => null,
                'github_url' => null,
                'accent_tone' => '#C97A2B',
                'featured' => false,
                'is_published' => true,
                'sort_order' => 6,
            ],
            [
                'title' => 'Dekho Ladakh',
                'slug' => 'dekho-ladakh',
                'tagline' => 'Destination-first tourism portal exploring Ladakh routes and stays',
                'category' => 'Tourism',
                'role' => 'Web Developer',
                'year' => '2024',
                'summary' => 'Responsive regional tourism website highlighting Ladakh itineraries, cultural routes, and essential travel guidance for visitors.',
                'challenge' => 'Organize high-altitude travel information, routes, and seasonal experiences into an intuitive mobile browsing flow.',
                'solution' => 'Structured destination-focused layouts with clear visual cards, clean navigation, and responsive photography framing.',
                'highlights' => [
                    'Structured destination guides and curated itinerary pages',
                    'Mobile-first layouts designed for quick on-the-go reading',
                    'Clean visual hierarchy emphasizing regional photography and clarity',
                ],
                'tech_stack' => ['HTML5', 'CSS3', 'Tailwind CSS', 'JavaScript', 'PHP'],
                'live_url' => null,
                'github_url' => null,
                'accent_tone' => '#3D6B7E',
                'featured' => false,
                'is_published' => true,
                'sort_order' => 7,
            ],
            [
                'title' => 'Linkly',
                'slug' => 'linkly',
                'tagline' => 'Centralized link organization and management application',
                'category' => 'Utility',
                'role' => 'Full Stack Developer',
                'year' => '2025',
                'summary' => 'Web-based link management system allowing users to create, categorize, organize, and access collections of links from a single clean dashboard.',
                'challenge' => 'Simplify organizing scattered URLs and categories into a fast, clutter-free workflow.',
                'solution' => 'Implemented authenticated CRUD management, instant filtering, and structured relational persistence.',
                'highlights' => [
                    'Centralized link creation, tagging, and organization dashboard',
                    'Clean RESTful CRUD operations with validation and auth',
                    'Fast search and responsive card/list views',
                ],
                'tech_stack' => ['Laravel', 'PHP', 'MySQL', 'Tailwind CSS', 'JavaScript'],
                'live_url' => null,
                'github_url' => null,
                'accent_tone' => '#5A6772',
                'featured' => false,
                'is_published' => true,
                'sort_order' => 8,
            ],
        ];

        foreach ($projects as $item) {
            Project::updateOrCreate(['slug' => $item['slug']], $item);
        }

        Experience::query()->delete();
        $experiences = [
            [
                'type' => 'work',
                'title' => 'Freelance Full Stack Developer',
                'organization' => 'Albarrfoods.com',
                'period' => '05/2026 – 07/2026',
                'location' => 'Remote',
                'website_url' => 'https://albarrfoods.com',
                'summary' => 'Collaborated as a Full Stack Developer to build and enhance a modern e-commerce platform using Laravel, PHP, MySQL, JavaScript, and Tailwind CSS.',
                'highlights' => [
                    'Developed responsive product pages, category management, and frontend components for desktop and mobile',
                    'Implemented database-driven backend features supporting product and category operations',
                    'Partnered on debugging, feature implementation, and overall shopping usability',
                ],
                'sort_order' => 1,
            ],
            [
                'type' => 'work',
                'title' => 'Freelance Full Stack Developer',
                'organization' => 'Driyum.com',
                'period' => '01/2026 – 03/2026',
                'location' => 'Remote',
                'website_url' => 'https://driyum.com',
                'summary' => 'Developed a full-stack e-commerce web application using Laravel MVC architecture, PHP, MySQL, JavaScript, and Tailwind CSS.',
                'highlights' => [
                    'Implemented product management, category management, responsive product pages, and admin dashboard functionality',
                    'Built database-driven backend logic and consistent cross-device responsive views',
                    'Managed source code integrity using Git-based version control',
                ],
                'sort_order' => 2,
            ],
            [
                'type' => 'work',
                'title' => 'Freelance Full Stack Developer',
                'organization' => 'DairyMilk',
                'period' => '04/2025 – 07/2025',
                'location' => 'Jammu & Kashmir',
                'website_url' => null,
                'summary' => 'Developed a business management and billing system for milk vendors to manage customers, daily milk deliveries, transactions, and monthly billing.',
                'highlights' => [
                    'Automated monthly bill calculations based on customer-specific delivery records and milk rates',
                    'Built an admin dashboard for customer records, daily deliveries, and transaction tracking',
                    'Designed database-driven workflows in Laravel, PHP, MySQL, and Tailwind CSS to replace manual ledgers',
                ],
                'sort_order' => 3,
            ],
            [
                'type' => 'work',
                'title' => 'Freelance Web Developer',
                'organization' => 'Zubitours.com',
                'period' => '03/2023 – 06/2024',
                'location' => 'Jammu & Kashmir',
                'website_url' => 'https://zubitours.com',
                'summary' => 'Developed and maintained a production travel and tourism website for presenting tour packages, destinations, and business information.',
                'highlights' => [
                    'Implemented responsive frontend interfaces using HTML, CSS, JavaScript, and Tailwind CSS',
                    'Built dynamic website functionality and database-driven features with PHP and Laravel',
                    'Handled independent development, debugging, stakeholder collaboration, and production deployment',
                ],
                'sort_order' => 4,
            ],
            [
                'type' => 'education',
                'title' => "Honor's of Computer Applications",
                'organization' => 'Amar Singh College',
                'period' => '07/2025 – 07/2026',
                'location' => 'Srinagar, J&K',
                'website_url' => null,
                'summary' => 'Focused upper-division study in software engineering, full-stack architecture, and intelligent systems.',
                'highlights' => [
                    'Full Stack Web Development',
                    'Software Engineering',
                    'Artificial Intelligence & Machine Learning',
                ],
                'sort_order' => 5,
            ],
            [
                'type' => 'education',
                'title' => "Bachelor's of Computer Applications",
                'organization' => 'Amar Singh College',
                'period' => '09/2022 – 06/2025',
                'location' => 'Srinagar, J&K',
                'website_url' => null,
                'summary' => 'Core computer science foundation covering algorithms, object-oriented programming, networking, and web technologies.',
                'highlights' => [
                    'C, C++ with OOP, Java, and Python Programming',
                    'Designing Algorithms, Data Communications & Computer Networking',
                    'HTML, CSS, JavaScript, Calculus, Linear & Abstract Algebra',
                ],
                'sort_order' => 6,
            ],
            [
                'type' => 'education',
                'title' => 'Non-Medical (10+2)',
                'organization' => 'Amar Singh College',
                'period' => '11/2019 – 12/2021',
                'location' => 'Srinagar, J&K',
                'website_url' => null,
                'summary' => 'Higher secondary studies in analytical sciences and mathematics.',
                'highlights' => [
                    'Mathematics, Physics, Chemistry, English, Physical Education',
                ],
                'sort_order' => 7,
            ],
        ];

        foreach ($experiences as $exp) {
            Experience::create($exp);
        }

        Skill::query()->delete();
        $skills = [
            ['name' => 'React', 'category' => 'Frontend', 'proficiency' => 88, 'sort_order' => 1],
            ['name' => 'JavaScript (ES6+)', 'category' => 'Frontend', 'proficiency' => 92, 'sort_order' => 2],
            ['name' => 'Tailwind CSS', 'category' => 'Frontend', 'proficiency' => 94, 'sort_order' => 3],
            ['name' => 'HTML5 & CSS3', 'category' => 'Frontend', 'proficiency' => 95, 'sort_order' => 4],
            ['name' => 'Responsive UI & DOM', 'category' => 'Frontend', 'proficiency' => 92, 'sort_order' => 5],
            ['name' => 'Three.js / WebGL', 'category' => 'Frontend', 'proficiency' => 82, 'sort_order' => 6],

            ['name' => 'PHP', 'category' => 'Backend & APIs', 'proficiency' => 94, 'sort_order' => 10],
            ['name' => 'Laravel', 'category' => 'Backend & APIs', 'proficiency' => 94, 'sort_order' => 11],
            ['name' => 'REST APIs', 'category' => 'Backend & APIs', 'proficiency' => 92, 'sort_order' => 12],
            ['name' => 'MVC Architecture', 'category' => 'Backend & APIs', 'proficiency' => 92, 'sort_order' => 13],
            ['name' => 'CRUD & Admin Systems', 'category' => 'Backend & APIs', 'proficiency' => 95, 'sort_order' => 14],

            ['name' => 'MySQL', 'category' => 'Database & Security', 'proficiency' => 91, 'sort_order' => 20],
            ['name' => 'Relational Schema Design', 'category' => 'Database & Security', 'proficiency' => 90, 'sort_order' => 21],
            ['name' => 'OAuth, JWT & Sanctum', 'category' => 'Database & Security', 'proficiency' => 88, 'sort_order' => 22],
            ['name' => 'Bcrypt & Auth Guards', 'category' => 'Database & Security', 'proficiency' => 90, 'sort_order' => 23],
            ['name' => 'Validation & Web Security', 'category' => 'Database & Security', 'proficiency' => 89, 'sort_order' => 24],

            ['name' => 'Git & GitHub', 'category' => 'Tooling & Practices', 'proficiency' => 90, 'sort_order' => 30],
            ['name' => 'Composer & Artisan', 'category' => 'Tooling & Practices', 'proficiency' => 92, 'sort_order' => 31],
            ['name' => 'Postman & API Debugging', 'category' => 'Tooling & Practices', 'proficiency' => 90, 'sort_order' => 32],
            ['name' => 'Production Deployment', 'category' => 'Tooling & Practices', 'proficiency' => 88, 'sort_order' => 33],
            ['name' => 'Agile & SDLC', 'category' => 'Tooling & Practices', 'proficiency' => 86, 'sort_order' => 34],
            ['name' => 'AI-Assisted Workflows', 'category' => 'Tooling & Practices', 'proficiency' => 90, 'sort_order' => 35],
        ];

        foreach ($skills as $skill) {
            Skill::create($skill);
        }
    }
}
