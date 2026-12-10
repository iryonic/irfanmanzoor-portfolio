<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'tagline',
        'category',
        'role',
        'year',
        'summary',
        'challenge',
        'solution',
        'highlights',
        'tech_stack',
        'live_url',
        'github_url',
        'cover_image',
        'accent_tone',
        'featured',
        'is_published',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'highlights' => 'array',
            'tech_stack' => 'array',
            'featured' => 'boolean',
            'is_published' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
