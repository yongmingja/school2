<?php

namespace Database\Factories;

use App\Models\Instrument;
use Illuminate\Database\Eloquent\Factories\Factory;

class InstrumentFactory extends Factory
{
    protected $model = Instrument::class;

    public function definition(): array
    {
        static $instruments = ['Piano', 'Violin', 'Guitar', 'Drums', 'Flute', 'Cello', 'Vocal', 'Saxophone', 'Trumpet', 'Harp'];
        static $icons = ['🎹', '🎻', '🎸', '🥁', '🪈', '🎻', '🎤', '🎷', '🎺', '🪗'];
        static $index = 0;

        $i = $index % count($instruments);
        $index++;

        return [
            'name' => $instruments[$i] . ' ' . fake()->unique()->numberBetween(1, 999),
            'icon' => $icons[$i],
            'description' => fake()->sentence(),
            'is_active' => true,
        ];
    }

    public function piano(): static
    {
        return $this->state(fn () => ['name' => 'Piano', 'icon' => '🎹']);
    }
}
