<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\Experience;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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

        return response()->json([
            'message' => 'Message received. Irfan will respond shortly.',
            'id' => $record->id,
        ], 201);
    }
}
