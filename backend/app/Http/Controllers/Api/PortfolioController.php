<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\ContactMessageNotification;
use App\Models\ContactMessage;
use App\Models\Experience;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Testing\Fakes\MailFake;

class PortfolioController extends Controller
{
    public static function payload(): array
    {
        $profile = PortfolioProfile::first();
        $projects = Project::where('is_published', true)
            ->orderBy('sort_order')
            ->orderByDesc('featured')
            ->get();
        $experiences = Experience::orderBy('sort_order')->get();
        $skills = Skill::orderBy('sort_order')->get();

        return [
            'profile' => $profile,
            'projects' => $projects,
            'experiences' => $experiences,
            'skills' => $skills,
        ];
    }

    public function index(): JsonResponse
    {
        return response()->json(self::payload());
    }

    public function projects(): JsonResponse
    {
        $projects = Project::where('is_published', true)
            ->orderBy('sort_order')
            ->get();

        return response()->json(['projects' => $projects]);
    }

    public function project(string $slug): JsonResponse
    {
        $project = Project::where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        return response()->json(['project' => $project]);
    }

    public function contact(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'subject' => ['nullable', 'string', 'max:160'],
            'project_type' => ['nullable', 'string', 'max:80'],
            'message' => ['required', 'string', 'min:10', 'max:3000'],
        ]);

        $record = ContactMessage::create([
            ...$validated,
            'ip_address' => $request->ip(),
            'is_read' => false,
        ]);

        $this->notifyContactByEmail($record);

        return response()->json([
            'message' => 'Message received. Irfan will respond shortly.',
            'id' => $record->id,
        ], 201);
    }

    private function notifyContactByEmail(ContactMessage $record): void
    {
        $recipient = config('mail.contact_to')
            ?: PortfolioProfile::query()->value('email')
            ?: config('mail.from.address');

        if (!is_string($recipient) || !filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
            return;
        }

        $isFaked = Mail::getFacadeRoot() instanceof MailFake;
        $mailer = config('mail.default');
        $smtpPassword = config('mail.mailers.smtp.password');

        if (!$isFaked && $mailer === 'smtp' && (!is_string($smtpPassword) || trim($smtpPassword) === '' || $smtpPassword === 'REPLACE_WITH_MAIL_PASSWORD')) {
            Log::warning('Contact notification email skipped: configure SMTP MAIL_PASSWORD in .env.', [
                'contact_id' => $record->id,
            ]);
            return;
        }

        try {
            Mail::to($recipient)->send(new ContactMessageNotification($record));
        } catch (\Throwable $e) {
            Log::error('Failed to send contact notification email.', [
                'contact_id' => $record->id,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
