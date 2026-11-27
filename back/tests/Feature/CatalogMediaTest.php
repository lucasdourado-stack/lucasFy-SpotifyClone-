<?php

namespace Tests\Feature;

use Tests\TestCase;

class CatalogMediaTest extends TestCase
{
    public function test_seed_audio_files_have_supported_headers(): void
    {
        $catalog = json_decode(file_get_contents(database_path('seeders/data/catalog.json')), true, 512, JSON_THROW_ON_ERROR);
        foreach ($catalog['tracks'] as $track) {
            $file = resource_path('media/'.preg_replace('#^/mock/#', '', $track['audioUrl']));
            $this->assertFileExists($file);
            $this->assertGreaterThan(1000, filesize($file));
            $header = file_get_contents($file, false, null, 0, 44);
            if (str_ends_with($file, '.mp3')) {
                $this->assertTrue(substr($header, 0, 3) === 'ID3' || (ord($header[0]) === 255 && (ord($header[1]) & 224) === 224));
            } else {
                $this->assertSame('RIFF', substr($header, 0, 4));
                $this->assertSame('WAVE', substr($header, 8, 4));
                $length = unpack('V', substr($header, 40, 4))[1];
                $rate = unpack('V', substr($header, 28, 4))[1];
                $this->assertEquals($track['duration'], $length / $rate);
            }
        }
    }
}
