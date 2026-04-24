<?php

namespace Database\Factories;

use App\Models\Lesson;
use App\Models\Teacher;
use Illuminate\Database\Eloquent\Factories\Factory;

class LessonFactory extends Factory
{
    protected $model = Lesson::class;

    public function definition(): array
    {
        $start = fake()->dateTimeBetween('-1 month', '+1 month');
        $end = (clone $start)->modify('+1 hour');

        return [
            'teacher_id' => Teacher::factory(),
            'title' => fake()->randomElement([
                'Piano Technique', 'Guitar Fundamentals', 'Violin Masterclass',
                'Drum Basics', 'Music Theory', 'Vocal Training',
            ]),
            'type' => fake()->randomElement(['individual', 'group']),
            'starts_at' => $start,
            'ends_at' => $end,
            'status' => 'scheduled',
            'location' => 'Studio A',
        ];
    }

    public function individual(): static
    {
        return $this->state(fn (array $attributes) => ['type' => 'individual']);
    }

    public function group(): static
    {
        return $this->state(fn (array $attributes) => ['type' => 'group']);
    }

    public function scheduled(): static
    {
        return $this->state(fn (array $attributes) => [
            'starts_at' => now()->addDay()->setHour(10)->setMinute(0)->setSecond(0),
            'ends_at' => now()->addDay()->setHour(11)->setMinute(0)->setSecond(0),
            'status' => 'scheduled',
        ]);
    }

    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'starts_at' => now()->subDay()->setHour(10)->setMinute(0)->setSecond(0),
            'ends_at' => now()->subDay()->setHour(11)->setMinute(0)->setSecond(0),
            'status' => 'completed',
        ]);
    }

    public function cancelled(): static
    {
        return $this->state(fn (array $attributes) => ['status' => 'cancelled']);
    }
}
