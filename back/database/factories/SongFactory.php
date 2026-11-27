<?php

namespace Database\Factories;

use App\Models\Album;
use Illuminate\Database\Eloquent\Factories\Factory;

class SongFactory extends Factory
{
    public function definition(): array
    {
        return ['album_id' => Album::factory(), 'name' => fake()->words(3, true), 'duration' => fake()->numberBetween(90, 360), 'color' => '#294e59', 'lyrics' => null, 'released_at' => fake()->date()];
    }
}
