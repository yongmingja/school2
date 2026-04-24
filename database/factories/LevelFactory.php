<?php

namespace Database\Factories;

use App\Models\Level;
use Illuminate\Database\Eloquent\Factories\Factory;

class LevelFactory extends Factory
{
    protected $model = Level::class;

    public function definition(): array
    {
        static $levels = ['Beginner', 'Elementary', 'Intermediate', 'Upper Intermediate', 'Advanced', 'Professional'];
        static $colors = ['#10B981', '#3B82F6', '#F59E0B', '#F97316', '#EF4444', '#8B5CF6'];
        static $index = 0;

        $i = $index % count($levels);
        $index++;

        return [
            'name' => $levels[$i] . ' ' . fake()->unique()->numberBetween(1, 999),
            'order' => $i + 1,
            'color' => $colors[$i],
        ];
    }
}
