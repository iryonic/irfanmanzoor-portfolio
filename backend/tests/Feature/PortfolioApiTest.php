<?php

namespace Tests\Feature;

use App\Mail\ContactMessageNotification;
use Database\Seeders\PortfolioSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PortfolioApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(PortfolioSeeder::class);
    }

    public function test_public_portfolio_endpoint_returns_seeded_data(): void
    {
        $response = $this->getJson('/api/portfolio');

        $response->assertOk()
            ->assertJsonPath('profile.full_name', 'Irfan Manzoor')
            ->assertJsonPath('profile.email', 'hire.iry@gmail.com')
            ->assertJsonCount(8, 'projects')
            ->assertJsonCount(7, 'experiences')
            ->assertJsonCount(22, 'skills');
    }

    public function test_contact_submission_validates_and_persists(): void
    {
        Mail::fake();

        $this->postJson('/api/contact', [
            'name' => 'Aarav',
            'email' => 'invalid',
            'message' => 'short',
        ])->assertStatus(422);

        $this->postJson('/api/contact', [
            'name' => 'Aarav Sharma',
            'email' => 'aarav@example.com',
            'project_type' => 'Web Application',
            'subject' => 'Laravel build',
            'message' => 'Looking to collaborate on a Laravel and React application.',
        ])->assertCreated();

        $this->assertDatabaseHas('contact_messages', [
            'email' => 'aarav@example.com',
            'is_read' => false,
        ]);

        Mail::assertSent(ContactMessageNotification::class, function (ContactMessageNotification $mail): bool {
            $mail->assertSeeInHtml('Aarav Sharma');
            $mail->assertSeeInHtml('Looking to collaborate on a Laravel and React application.');

            return $mail->hasTo('hire.iry@gmail.com')
                && $mail->hasReplyTo('aarav@example.com')
                && $mail->contactMessage->subject === 'Laravel build';
        });
    }

    public function test_contact_submission_still_succeeds_if_mail_transport_fails(): void
    {
        Mail::shouldReceive('getFacadeRoot')->andReturn(new \stdClass());
        Mail::shouldReceive('to')->andThrow(new \RuntimeException('SMTP down'));

        $this->postJson('/api/contact', [
            'name' => 'Zaid Khan',
            'email' => 'zaid@example.com',
            'project_type' => 'Full Stack',
            'subject' => 'Emergency fallback check',
            'message' => 'Ensuring the database record persists even when SMTP fails.',
        ])->assertCreated();

        $this->assertDatabaseHas('contact_messages', [
            'email' => 'zaid@example.com',
        ]);
    }

    public function test_admin_endpoints_require_authentication(): void
    {
        $this->getJson('/api/admin/overview')->assertUnauthorized();
        $this->postJson('/api/admin/projects', ['title' => 'Blocked'])->assertUnauthorized();
    }

    public function test_admin_can_sign_in_and_manage_portfolio(): void
    {
        $login = $this->postJson('/api/auth/login', [
            'email' => 'hire.iry@gmail.com',
            'password' => 'IrfanAdmin@2026',
        ])->assertOk();

        $token = $login->json('token');
        $headers = ['Authorization' => "Bearer {$token}"];

        $this->getJson('/api/admin/overview', $headers)
            ->assertOk()
            ->assertJsonPath('stats.projects_total', 8);

        $created = $this->postJson('/api/admin/projects', [
            'title' => 'Sample Custom Project',
            'tagline' => 'Testing CRUD endpoint',
            'category' => 'Web Application',
            'role' => 'Full Stack Developer',
            'year' => '2026',
            'summary' => 'Full summary text for test project.',
            'tech_stack' => ['Laravel', 'React'],
            'featured' => false,
            'is_published' => true,
            'sort_order' => 9,
        ], $headers)->assertCreated();

        $id = $created->json('project.id');

        $this->putJson("/api/admin/projects/{$id}", [
            'title' => 'Updated Project Title',
            'tagline' => 'Updated tagline',
            'category' => 'Web Application',
            'role' => 'Full Stack Developer',
            'year' => '2026',
            'summary' => 'Updated summary text.',
        ], $headers)->assertOk()->assertJsonPath('project.title', 'Updated Project Title');

        $this->deleteJson("/api/admin/projects/{$id}", [], $headers)->assertOk();

        Storage::fake('public');
        $this->postJson('/api/admin/upload', [
            'file' => UploadedFile::fake()->image('preview.png', 400, 300),
            'folder' => 'projects',
        ], $headers)->assertCreated()->assertJsonStructure(['url', 'path', 'filename']);

        $heroUpload = $this->postJson('/api/admin/upload', [
            'file' => UploadedFile::fake()->image('look4.png', 768, 1024),
            'folder' => 'hero',
        ], $headers)->assertCreated()->assertJsonStructure(['url', 'path', 'filename']);

        $aboutUpload = $this->postJson('/api/admin/upload', [
            'file' => UploadedFile::fake()->image('about-reveal.png', 800, 1000),
            'folder' => 'about',
        ], $headers)->assertCreated()->assertJsonStructure(['url', 'path', 'filename']);

        $profile = $this->getJson('/api/admin/profile', $headers)->assertOk()->json('profile');
        $customPoses = [
            [
                'id' => 'custom-look',
                'label' => 'Editorial Suit',
                'caption' => 'Production Release',
                'poster_text' => 'IRONY',
                'hero_heading' => "Based From\nKashmir",
                'hero_lines' => ['Hyderpora, J&K', 'Laravel & React', '', 'Available Remote'],
                'image_url' => $heroUpload->json('url'),
                'scale' => 0.96,
                'offset_x' => -1.5,
                'offset_y' => 0.5,
            ],
        ];
        $customSocialLinks = [
            ['id' => 's1', 'platform' => 'github', 'label' => 'GitHub', 'url' => 'https://github.com/iryonic'],
            ['id' => 's2', 'platform' => 'linkedin', 'label' => 'LinkedIn', 'url' => 'https://linkedin.com/in/irfanmanzoor'],
            ['id' => 's3', 'platform' => 'x', 'label' => 'X / Twitter', 'url' => 'https://x.com/iryonic'],
            ['id' => 's4', 'platform' => 'instagram', 'label' => 'Instagram', 'url' => 'https://instagram.com/iryonic'],
        ];
        $this->putJson('/api/admin/profile', array_merge($profile, [
            'full_name' => 'Irfan Manzoor',
            'hero_poster_text' => 'IrOny',
            'about_image_url' => $aboutUpload->json('url'),
            'about_hover_image_url' => $heroUpload->json('url'),
            'hero_poses' => $customPoses,
            'social_links' => $customSocialLinks,
        ]), $headers)
            ->assertOk()
            ->assertJsonPath('profile.full_name', 'Irfan Manzoor')
            ->assertJsonPath('profile.hero_poster_text', 'IrOny')
            ->assertJsonPath('profile.about_image_url', $aboutUpload->json('url'))
            ->assertJsonPath('profile.about_hover_image_url', $heroUpload->json('url'))
            ->assertJsonPath('profile.hero_poses.0.label', 'Editorial Suit')
            ->assertJsonPath('profile.hero_poses.0.poster_text', 'IRONY')
            ->assertJsonPath('profile.hero_poses.0.hero_heading', "Based From\nKashmir")
            ->assertJsonCount(3, 'profile.hero_poses.0.hero_lines')
            ->assertJsonCount(4, 'profile.social_links')
            ->assertJsonPath('profile.social_links.2.platform', 'x');

        $this->getJson('/api/portfolio')
            ->assertOk()
            ->assertJsonPath('profile.full_name', 'Irfan Manzoor')
            ->assertJsonPath('profile.hero_poster_text', 'IrOny')
            ->assertJsonPath('profile.about_image_url', $aboutUpload->json('url'))
            ->assertJsonPath('profile.about_hover_image_url', $heroUpload->json('url'))
            ->assertJsonPath('profile.hero_poses.0.poster_text', 'IRONY')
            ->assertJsonPath('profile.hero_poses.0.image_url', $heroUpload->json('url'))
            ->assertJsonPath('profile.hero_poses.0.hero_lines.0', 'Hyderpora, J&K')
            ->assertJsonPath('profile.hero_poses.0.scale', 0.96)
            ->assertJsonCount(4, 'profile.social_links')
            ->assertJsonPath('profile.social_links.3.url', 'https://instagram.com/iryonic');
    }

    public function test_spa_entrypoint_serves_built_react_bundle(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee('window.__INITIAL_PORTFOLIO__=', false)
            ->assertSee('Irfan Manzoor', false);

        $this->get('/admin')->assertOk();
    }
}
