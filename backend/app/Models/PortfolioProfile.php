<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PortfolioProfile extends Model
{
    protected $fillable = [
        'full_name',
        'brand_mark',
        'headline',
        'hero_title',
        'hero_poster_text',
        'about_image_url',
        'about_hover_image_url',
        'hero_subtitle',
        'availability_label',
        'is_available',
        'bio',
        'email',
        'phone',
        'location',
        'github_url',
        'linkedin_url',
        'website_url',
        'social_links',
        'resume_url',
        'languages',
        'hero_model_type',
        'hero_glb_url',
        'hero_poses',
        'meta_title',
        'meta_description',
    ];

    protected function casts(): array
    {
        return [
            'is_available' => 'boolean',
            'languages' => 'array',
            'social_links' => 'array',
            'hero_poses' => 'array',
        ];
    }
}
