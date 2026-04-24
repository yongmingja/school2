<?php

namespace Database\Factories;

use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class StudentFactory extends Factory
{
    protected $model = Student::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'date_of_birth' => fake()->dateTimeBetween('-18 years', '-8 years'),
            'enrollment_date' => fake()->dateTimeBetween('-2 years', 'now'),
            'status' => 'active',
            'phone' => fake()->phoneNumber(),
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => ['status' => 'inactive']);
    }

    public function graduated(): static
    {
        return $this->state(fn (array $attributes) => ['status' => 'graduated']);
    }
}
