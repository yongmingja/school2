<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lesson_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->foreignId('teacher_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->enum('attendance', ['present', 'absent', 'late'])->default('present');

            // Per-student ratings (1-5)
            $table->unsignedTinyInteger('rating_technique')->nullable();
            $table->unsignedTinyInteger('rating_music_theory')->nullable();
            $table->unsignedTinyInteger('rating_practice_effort')->nullable();
            $table->unsignedTinyInteger('rating_attitude')->nullable();
            $table->unsignedTinyInteger('rating_overall_progress')->nullable();

            // Per-student written feedback
            $table->text('strengths')->nullable();
            $table->text('areas_for_improvement')->nullable();
            $table->text('goals_next_session')->nullable();
            $table->text('comments')->nullable();

            $table->timestamps();

            $table->unique(['lesson_id', 'student_id']);
        });

        // Separate table for group lesson narrative (one per lesson)
        Schema::create('lesson_group_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('teacher_id')->constrained()->cascadeOnDelete();
            $table->text('activity_description')->nullable();
            $table->text('ensemble_dynamics')->nullable();
            $table->text('group_strengths')->nullable();
            $table->text('group_challenges')->nullable();
            $table->text('recommendations_next_session')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lesson_group_reports');
        Schema::dropIfExists('lesson_reports');
    }
};
