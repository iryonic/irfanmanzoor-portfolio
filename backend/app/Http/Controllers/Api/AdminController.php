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
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    public function overview(): JsonResponse
    {
        return response()->json([
            'stats' => [
                'projects_total' => Project::count(),
                'projects_published' => Project::where('is_published', true)->count(),
                'projects_featured' => Project::where('featured', true)->count(),
                'experiences_total' => Experience::count(),
                'skills_total' => Skill::count(),
                'messages_unread' => ContactMessage::where('is_read', false)->count(),
                'messages_total' => ContactMessage::count(),
            ],
            'recent_messages' => ContactMessage::latest()->take(5)->get(),
        ]);
    }

    public function getProfile(): JsonResponse
    {
        return response()->json(['profile' => PortfolioProfile::first()]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $profile = PortfolioProfile::firstOrFail();

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:120'],
            'brand_mark' => ['required', 'string', 'max:60'],
            'headline' => ['required', 'string', 'max:140'],
            'hero_title' => ['required', 'string', 'max:180'],
            'hero_poster_text' => ['nullable', 'string', 'max:120'],
            'about_image_url' => ['nullable', 'string', 'max:500'],
            'about_hover_image_url' => ['nullable', 'string', 'max:500'],
            'hero_subtitle' => ['required', 'string', 'max:600'],
            'availability_label' => ['required', 'string', 'max:140'],
            'is_available' => ['boolean'],
            'bio' => ['required', 'string', 'max:2500'],
            'email' => ['required', 'email', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'location' => ['nullable', 'string', 'max:140'],
            'github_url' => ['nullable', 'string', 'max:255'],
            'linkedin_url' => ['nullable', 'string', 'max:255'],
            'website_url' => ['nullable', 'string', 'max:255'],
            'social_links' => ['nullable', 'array', 'max:16'],
            'social_links.*.id' => ['required', 'string', 'max:64'],
            'social_links.*.platform' => ['required', 'string', 'max:40'],
            'social_links.*.label' => ['nullable', 'string', 'max:60'],
            'social_links.*.url' => ['nullable', 'string', 'max:500'],
            'resume_url' => ['nullable', 'string', 'max:255'],
            'languages' => ['nullable', 'array'],
            'languages.*' => ['string', 'max:40'],
            'hero_model_type' => ['sometimes', 'required', Rule::in(['depth_rig', 'glb'])],
            'hero_glb_url' => ['nullable', 'string', 'max:255'],
            'hero_poses' => ['nullable', 'array', 'max:12'],
            'hero_poses.*.id' => ['required', 'string', 'max:64'],
            'hero_poses.*.label' => ['required', 'string', 'max:80'],
            'hero_poses.*.caption' => ['nullable', 'string', 'max:160'],
            'hero_poses.*.poster_text' => ['nullable', 'string', 'max:120'],
            'hero_poses.*.hero_heading' => ['nullable', 'string', 'max:120'],
            'hero_poses.*.hero_lines' => ['nullable', 'array', 'max:6'],
            'hero_poses.*.hero_lines.*' => ['nullable', 'string', 'max:120'],
            'hero_poses.*.image_url' => ['required', 'string', 'max:500'],
            'hero_poses.*.depth_url' => ['nullable', 'string', 'max:500'],
            'hero_poses.*.normal_url' => ['nullable', 'string', 'max:500'],
            'hero_poses.*.scale' => ['nullable', 'numeric', 'min:0.5', 'max:1.8'],
            'hero_poses.*.offset_x' => ['nullable', 'numeric', 'min:-50', 'max:50'],
            'hero_poses.*.offset_y' => ['nullable', 'numeric', 'min:-50', 'max:50'],
            'meta_title' => ['nullable', 'string', 'max:160'],
            'meta_description' => ['nullable', 'string', 'max:320'],
        ]);

        if (array_key_exists('hero_poses', $validated) && is_array($validated['hero_poses'])) {
            $validated['hero_poses'] = array_values(array_map(function (array $pose): array {
                if (isset($pose['hero_lines']) && is_array($pose['hero_lines'])) {
                    $pose['hero_lines'] = array_values(array_filter(
                        array_map(fn ($line) => is_string($line) ? trim($line) : '', $pose['hero_lines']),
                        fn (string $line) => $line !== ''
                    ));
                }
                return $pose;
            }, $validated['hero_poses']));
        }

        if (array_key_exists('social_links', $validated)) {
            $normalizedLinks = [];
            if (is_array($validated['social_links'])) {
                foreach ($validated['social_links'] as $entry) {
                    $url = is_string($entry['url'] ?? null) ? trim($entry['url']) : '';
                    if ($url === '') {
                        continue;
                    }
                    $platform = strtolower(trim((string) $entry['platform']));
                    $rawLabel = is_string($entry['label'] ?? null) ? trim($entry['label']) : '';
                    $normalizedLinks[] = [
                        'id' => trim((string) $entry['id']),
                        'platform' => $platform,
                        'label' => $rawLabel !== '' ? $rawLabel : ucfirst($platform),
                        'url' => $url,
                    ];
                }
            }
            $validated['social_links'] = $normalizedLinks;

            $findPlatformUrl = function (string $target) use ($normalizedLinks): ?string {
                foreach ($normalizedLinks as $item) {
                    if ($item['platform'] === $target) {
                        return $item['url'];
                    }
                }
                return null;
            };

            $validated['github_url'] = $findPlatformUrl('github');
            $validated['linkedin_url'] = $findPlatformUrl('linkedin');
            $validated['website_url'] = $findPlatformUrl('website');
        }

        $profile->update($validated);

        return response()->json(['profile' => $profile->fresh()]);
    }

    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'max:25600'], // 25 MB max for .glb/images/pdf
            'folder' => ['nullable', Rule::in(['projects', 'hero', 'about', 'models', 'resume'])],
        ]);

        $file = $request->file('file');
        $ext = strtolower($file->getClientOriginalExtension());
        $allowed = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'glb', 'gltf', 'pdf'];

        if (!in_array($ext, $allowed, true)) {
            return response()->json([
                'message' => 'Unsupported file extension. Allowed: ' . implode(', ', $allowed),
            ], 422);
        }

        $folder = $request->input('folder', 'projects');
        $filename = Str::uuid()->toString() . '.' . $ext;
        $storedPath = $file->storeAs("uploads/{$folder}", $filename, 'public');

        return response()->json([
            'url' => '/storage/' . $storedPath,
            'path' => $storedPath,
            'filename' => $filename,
        ], 201);
    }

    // Projects CRUD
    public function projects(): JsonResponse
    {
        return response()->json([
            'projects' => Project::orderBy('sort_order')->orderByDesc('id')->get(),
        ]);
    }

    public function storeProject(Request $request): JsonResponse
    {
        $validated = $this->validateProject($request);
        if (empty($validated['slug'])) {
            $validated['slug'] = $this->uniqueSlug($validated['title']);
        }

        $project = Project::create($validated);

        return response()->json(['project' => $project], 201);
    }

    public function updateProject(Request $request, Project $project): JsonResponse
    {
        $validated = $this->validateProject($request, $project->id);
        $project->update($validated);

        return response()->json(['project' => $project->fresh()]);
    }

    public function destroyProject(Project $project): JsonResponse
    {
        $project->delete();

        return response()->json(['message' => 'Project deleted.']);
    }

    // Experiences CRUD
    public function experiences(): JsonResponse
    {
        return response()->json([
            'experiences' => Experience::orderBy('sort_order')->orderByDesc('id')->get(),
        ]);
    }

    public function storeExperience(Request $request): JsonResponse
    {
        $validated = $this->validateExperience($request);
        $experience = Experience::create($validated);

        return response()->json(['experience' => $experience], 201);
    }

    public function updateExperience(Request $request, Experience $experience): JsonResponse
    {
        $validated = $this->validateExperience($request);
        $experience->update($validated);

        return response()->json(['experience' => $experience->fresh()]);
    }

    public function destroyExperience(Experience $experience): JsonResponse
    {
        $experience->delete();

        return response()->json(['message' => 'Experience entry deleted.']);
    }

    // Skills CRUD
    public function skills(): JsonResponse
    {
        return response()->json([
            'skills' => Skill::orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function storeSkill(Request $request): JsonResponse
    {
        $validated = $this->validateSkill($request);
        $skill = Skill::create($validated);

        return response()->json(['skill' => $skill], 201);
    }

    public function updateSkill(Request $request, Skill $skill): JsonResponse
    {
        $validated = $this->validateSkill($request);
        $skill->update($validated);

        return response()->json(['skill' => $skill->fresh()]);
    }

    public function destroySkill(Skill $skill): JsonResponse
    {
        $skill->delete();

        return response()->json(['message' => 'Skill deleted.']);
    }

    // Contact Messages
    public function messages(): JsonResponse
    {
        return response()->json([
            'messages' => ContactMessage::latest()->get(),
        ]);
    }

    public function toggleMessageRead(ContactMessage $message): JsonResponse
    {
        $nextRead = !$message->is_read;
        $message->update([
            'is_read' => $nextRead,
            'read_at' => $nextRead ? now() : null,
        ]);

        return response()->json(['message_record' => $message->fresh()]);
    }

    public function destroyMessage(ContactMessage $message): JsonResponse
    {
        $message->delete();

        return response()->json(['message' => 'Message deleted.']);
    }

    private function validateProject(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:140'],
            'slug' => [
                'nullable',
                'string',
                'max:160',
                Rule::unique('projects', 'slug')->ignore($ignoreId),
            ],
            'tagline' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:60'],
            'role' => ['required', 'string', 'max:80'],
            'year' => ['required', 'string', 'max:20'],
            'summary' => ['required', 'string', 'max:2000'],
            'challenge' => ['nullable', 'string', 'max:2000'],
            'solution' => ['nullable', 'string', 'max:2000'],
            'highlights' => ['nullable', 'array'],
            'highlights.*' => ['string', 'max:240'],
            'tech_stack' => ['nullable', 'array'],
            'tech_stack.*' => ['string', 'max:50'],
            'live_url' => ['nullable', 'string', 'max:255'],
            'github_url' => ['nullable', 'string', 'max:255'],
            'cover_image' => ['nullable', 'string', 'max:255'],
            'accent_tone' => ['nullable', 'string', 'max:40'],
            'featured' => ['boolean'],
            'is_published' => ['boolean'],
            'sort_order' => ['integer'],
        ]);
    }

    private function validateExperience(Request $request): array
    {
        return $request->validate([
            'type' => ['required', Rule::in(['work', 'education'])],
            'title' => ['required', 'string', 'max:140'],
            'organization' => ['required', 'string', 'max:140'],
            'period' => ['required', 'string', 'max:60'],
            'location' => ['nullable', 'string', 'max:120'],
            'website_url' => ['nullable', 'string', 'max:255'],
            'summary' => ['nullable', 'string', 'max:1500'],
            'highlights' => ['nullable', 'array'],
            'highlights.*' => ['string', 'max:240'],
            'sort_order' => ['integer'],
        ]);
    }

    private function validateSkill(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'category' => ['required', 'string', 'max:80'],
            'proficiency' => ['required', 'integer', 'min:1', 'max:100'],
            'sort_order' => ['integer'],
        ]);
    }

    private function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'project';
        $slug = $base;
        $counter = 2;

        while (Project::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
