<?php

namespace App\Http\Controllers;

use App\Support\DashboardProfessor;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(DashboardProfessor $dashboard): Response
    {
        return Inertia::render('Professor/Dashboard', $dashboard->dados());
    }
}
