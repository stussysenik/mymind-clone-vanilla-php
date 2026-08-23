<?php
declare(strict_types=1);

// Keep deployment boring: PHP serves the static app shell and can later host
// a real persistence adapter without changing the browser contract.
readfile(__DIR__ . '/index.html');
