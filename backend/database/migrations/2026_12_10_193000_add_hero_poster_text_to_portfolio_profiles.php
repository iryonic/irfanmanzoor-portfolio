<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('portfolio_profiles', function (Blueprint $table) {
            if (!Schema::hasColumn('portfolio_profiles', 'hero_poster_text')) {
                $table->string('hero_poster_text', 120)->nullable()->after('hero_title');
            }
        });
    }

    public function down(): void
    {
        Schema::table('portfolio_profiles', function (Blueprint $table) {
            if (Schema::hasColumn('portfolio_profiles', 'hero_poster_text')) {
                $table->dropColumn('hero_poster_text');
            }
        });
    }
};
