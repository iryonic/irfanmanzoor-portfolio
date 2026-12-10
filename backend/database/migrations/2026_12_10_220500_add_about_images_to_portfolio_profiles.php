<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('portfolio_profiles', function (Blueprint $table) {
            if (!Schema::hasColumn('portfolio_profiles', 'about_image_url')) {
                $table->string('about_image_url', 500)->nullable()->after('hero_poster_text');
            }
            if (!Schema::hasColumn('portfolio_profiles', 'about_hover_image_url')) {
                $table->string('about_hover_image_url', 500)->nullable()->after('about_image_url');
            }
        });
    }

    public function down(): void
    {
        Schema::table('portfolio_profiles', function (Blueprint $table) {
            $drop = [];
            if (Schema::hasColumn('portfolio_profiles', 'about_image_url')) {
                $drop[] = 'about_image_url';
            }
            if (Schema::hasColumn('portfolio_profiles', 'about_hover_image_url')) {
                $drop[] = 'about_hover_image_url';
            }
            if ($drop !== []) {
                $table->dropColumn($drop);
            }
        });
    }
};
