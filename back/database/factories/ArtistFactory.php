<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ArtistFactory extends Factory
{
    public function definition(): array
    {
        return ['name' => fake()->unique()->name(), 'slug' => fake()->unique()->slug(3), 'biography' => fake()->paragraph(), 'genres' => [fake()->randomElement(['Pop', 'Rock', 'Jazz', 'Hip-Hop'])], 'role' => 'Artist', 'location' => fake()->city()];
    }
}
