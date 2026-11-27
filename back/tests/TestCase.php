<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    public function createApplication()
    {
        $app = parent::createApplication();
        $app['config']->set('database.connections.mysql.database', 'lucasfy_testing');
        $app['config']->set('mail.default', 'array');
        $app['config']->set('queue.default', 'sync');

        return $app;
    }
}
