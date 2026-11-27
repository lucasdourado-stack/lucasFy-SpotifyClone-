<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_unknown_root_returns_json(): void
    {
        $this->get('/')->assertNotFound()->assertJsonPath('status', 404);
    }
}
