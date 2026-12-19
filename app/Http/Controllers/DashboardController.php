<?php

namespace App\Http\Controllers;

use App\Support\DashboardProfessor;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request, DashboardProfessor $dashboard): Response
    {
        $mes = $request->query('mes');

        return Inertia::render('Professor/Dashboard', $dashboard->dados(is_string($mes) ? $mes : null));
    }
}
