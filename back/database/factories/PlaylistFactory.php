<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class PlaylistFactory extends Factory
{
    public function definition(): array
    {
        return ['user_id' => User::factory(), 'title' => fake()->words(2, true), 'description' => fake()->sentence(), 'is_public' => false, 'color' => '#294e59'];
    }
}
