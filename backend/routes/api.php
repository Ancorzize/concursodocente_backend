<?php

use App\Modules\Academic\Controllers\AssessmentComponentController;
use App\Modules\Academic\Controllers\AssessmentTestController;
use App\Modules\Academic\Controllers\OfficialSourceController;
use App\Modules\Academic\Controllers\OfficialSourceScopeController;
use App\Modules\Academic\Controllers\PreparationProfileController;
use App\Modules\Academic\Controllers\SelectionProcessController;
use App\Modules\Academic\Controllers\TeachingPositionAssessmentController;
use App\Modules\Academic\Controllers\TeachingPositionController;
use App\Modules\Authentication\Controllers\AuthController;
use App\Modules\Competencies\Controllers\CompetencyController;
use App\Modules\Contents\Controllers\ContentController;
use App\Modules\Contents\Controllers\StudentContentController;
use App\Modules\Progress\Controllers\ProgressController;
use App\Modules\Questions\Controllers\QuestionController;
use App\Modules\Reports\Controllers\AdminReportController;
use App\Modules\Reports\Controllers\StudentReportController;
use App\Modules\Simulations\Controllers\PracticeController;
use App\Modules\Simulations\Controllers\SimulationAdminController;
use App\Modules\Simulations\Controllers\SimulationStudentController;
use App\Modules\Topics\Controllers\TopicController;
use App\Modules\Users\Controllers\StudentPreparationProfileController;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Route;

Route::get('/health', function (): JsonResponse {
    return response()->json([
        'status' => 'success',
        'message' => 'API disponible.',
        'application' => 'CONCURSO-DOCENTE',
    ]);
});

Route::prefix('auth')->group(function (): void {
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/me', [AuthController::class, 'me'])->middleware('active');
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::prefix('v1')->middleware(['auth:sanctum', 'active'])->group(function (): void {
    Route::prefix('admin')->middleware('role:ADMIN')->group(function (): void {
        Route::get('/selection-processes', [SelectionProcessController::class, 'index']);
        Route::post('/selection-processes', [SelectionProcessController::class, 'store']);
        Route::get('/selection-processes/{selectionProcess}', [SelectionProcessController::class, 'show']);
        Route::put('/selection-processes/{selectionProcess}', [SelectionProcessController::class, 'update']);

        Route::get('/teaching-positions', [TeachingPositionController::class, 'index']);
        Route::post('/teaching-positions', [TeachingPositionController::class, 'store']);
        Route::get('/teaching-positions/{teachingPosition}', [TeachingPositionController::class, 'show']);
        Route::put('/teaching-positions/{teachingPosition}', [TeachingPositionController::class, 'update']);

        Route::get('/official-sources', [OfficialSourceController::class, 'index']);
        Route::post('/official-sources', [OfficialSourceController::class, 'store']);
        Route::get('/official-sources/{officialSource}', [OfficialSourceController::class, 'show']);
        Route::put('/official-sources/{officialSource}', [OfficialSourceController::class, 'update']);

        Route::get('/official-source-scopes', [OfficialSourceScopeController::class, 'index']);
        Route::post('/official-source-scopes', [OfficialSourceScopeController::class, 'store']);
        Route::patch('/official-source-scopes/{scope}/dates', [OfficialSourceScopeController::class, 'updateDates']);
        Route::post('/official-source-scopes/{scope}/supersede', [OfficialSourceScopeController::class, 'supersede']);
        Route::post('/official-source-scopes/{scope}/revoke', [OfficialSourceScopeController::class, 'revoke']);

        Route::get('/assessment-tests', [AssessmentTestController::class, 'index']);
        Route::post('/assessment-tests', [AssessmentTestController::class, 'store']);
        Route::get('/assessment-tests/{assessmentTest}', [AssessmentTestController::class, 'show']);
        Route::put('/assessment-tests/{assessmentTest}', [AssessmentTestController::class, 'update']);

        Route::get('/assessment-components', [AssessmentComponentController::class, 'index']);
        Route::post('/assessment-components', [AssessmentComponentController::class, 'store']);
        Route::get('/assessment-components/{assessmentComponent}', [AssessmentComponentController::class, 'show']);
        Route::put('/assessment-components/{assessmentComponent}', [AssessmentComponentController::class, 'update']);

        Route::get('/teaching-positions/{teachingPosition}/tests', [TeachingPositionAssessmentController::class, 'indexTests']);
        Route::post('/teaching-positions/{teachingPosition}/tests', [TeachingPositionAssessmentController::class, 'storeTest']);
        Route::put('/teaching-position-tests/{teachingPositionTest}', [TeachingPositionAssessmentController::class, 'updateTest']);

        Route::get('/teaching-position-tests/{teachingPositionTest}/components', [TeachingPositionAssessmentController::class, 'indexComponents']);
        Route::post('/teaching-position-tests/{teachingPositionTest}/components', [TeachingPositionAssessmentController::class, 'storeComponent']);
        Route::put('/teaching-position-components/{teachingPositionComponent}', [TeachingPositionAssessmentController::class, 'updateComponent']);

        Route::get('/competencies', [CompetencyController::class, 'index']);
        Route::post('/competencies', [CompetencyController::class, 'store']);
        Route::get('/competencies/{competency}', [CompetencyController::class, 'show']);
        Route::put('/competencies/{competency}', [CompetencyController::class, 'update']);
        Route::post('/competencies/{competency}/deactivate', [CompetencyController::class, 'deactivate']);

        Route::get('/topics', [TopicController::class, 'index']);
        Route::post('/topics', [TopicController::class, 'store']);
        Route::get('/topics/{topic}', [TopicController::class, 'show']);
        Route::put('/topics/{topic}', [TopicController::class, 'update']);
        Route::patch('/topics/{topic}/move', [TopicController::class, 'move']);
        Route::post('/topics/{topic}/deactivate', [TopicController::class, 'deactivate']);

        Route::get('/preparation-profiles', [PreparationProfileController::class, 'index']);
        Route::post('/preparation-profiles', [PreparationProfileController::class, 'store']);
        Route::get('/preparation-profiles/{preparationProfile}', [PreparationProfileController::class, 'show']);
        Route::put('/preparation-profiles/{preparationProfile}', [PreparationProfileController::class, 'update']);
        Route::put('/preparation-profiles/{preparationProfile}/positions', [PreparationProfileController::class, 'syncPositions']);
        Route::put('/preparation-profiles/{preparationProfile}/components', [PreparationProfileController::class, 'syncComponents']);
        Route::put('/preparation-profiles/{preparationProfile}/competencies', [PreparationProfileController::class, 'syncCompetencies']);
        Route::put('/preparation-profiles/{preparationProfile}/topics', [PreparationProfileController::class, 'syncTopics']);

        Route::get('/contents', [ContentController::class, 'index']);
        Route::post('/contents', [ContentController::class, 'store']);
        Route::get('/contents/{content}', [ContentController::class, 'show']);
        Route::put('/contents/{content}', [ContentController::class, 'update']);
        Route::post('/contents/{content}/deactivate', [ContentController::class, 'deactivate']);
        Route::post('/contents/{content}/publish', [ContentController::class, 'publish']);
        Route::delete('/contents/{content}', [ContentController::class, 'destroy']);

        Route::get('/questions', [QuestionController::class, 'index']);
        Route::post('/questions', [QuestionController::class, 'store']);
        Route::get('/questions/{question}', [QuestionController::class, 'show']);
        Route::put('/questions/{question}', [QuestionController::class, 'update']);
        Route::post('/questions/{question}/deactivate', [QuestionController::class, 'deactivate']);
        Route::post('/questions/{question}/activate', [QuestionController::class, 'activate']);
        Route::delete('/questions/{question}', [QuestionController::class, 'destroy']);

        Route::get('/simulations', [SimulationAdminController::class, 'index']);
        Route::post('/simulations', [SimulationAdminController::class, 'store']);
        Route::get('/simulations/{simulation}', [SimulationAdminController::class, 'show']);
        Route::put('/simulations/{simulation}', [SimulationAdminController::class, 'update']);
        Route::post('/simulations/{simulation}/activate', [SimulationAdminController::class, 'activate']);
        Route::post('/simulations/{simulation}/deactivate', [SimulationAdminController::class, 'deactivate']);
        Route::delete('/simulations/{simulation}', [SimulationAdminController::class, 'destroy']);

        Route::prefix('reports')->group(function (): void {
            Route::get('/overview', [AdminReportController::class, 'overview']);
            Route::get('/profiles', [AdminReportController::class, 'profiles']);
            Route::get('/competencies', [AdminReportController::class, 'competencies']);
            Route::get('/topics', [AdminReportController::class, 'topics']);
            Route::get('/students', [AdminReportController::class, 'students']);
            Route::get('/activity', [AdminReportController::class, 'activity']);
        });
    });

    Route::prefix('me')->middleware('role:STUDENT')->group(function (): void {
        Route::get('/preparation-profiles', [StudentPreparationProfileController::class, 'index']);
        Route::post('/preparation-profiles', [StudentPreparationProfileController::class, 'enroll']);
        Route::patch('/preparation-profiles/{profile}/active', [StudentPreparationProfileController::class, 'setActive']);
        Route::post('/preparation-profiles/{profile}/archive', [StudentPreparationProfileController::class, 'archive']);

        Route::get('/contents', [StudentContentController::class, 'index']);
        Route::get('/contents/{content}', [StudentContentController::class, 'show']);

        Route::prefix('practice')->group(function (): void {
            Route::get('/attempts', [PracticeController::class, 'index']);
            Route::post('/attempts', [PracticeController::class, 'store']);
            Route::get('/attempts/{attempt}', [PracticeController::class, 'show']);
            Route::get('/attempts/{attempt}/questions', [PracticeController::class, 'questions']);
            Route::get('/attempts/{attempt}/questions/{question}', [PracticeController::class, 'question']);
            Route::post('/attempts/{attempt}/answers', [PracticeController::class, 'saveAnswer']);
            Route::get('/attempts/{attempt}/progress', [PracticeController::class, 'progress']);
            Route::post('/attempts/{attempt}/finish', [PracticeController::class, 'finish']);
            Route::get('/attempts/{attempt}/evaluation', [PracticeController::class, 'evaluation']);
        });

        Route::get('/simulations', [SimulationStudentController::class, 'available']);
        Route::get('/simulations/{simulation}', [SimulationStudentController::class, 'simulationDetail']);

        Route::prefix('simulations/attempts')->group(function (): void {
            Route::get('/', [SimulationStudentController::class, 'indexAttempts']);
            Route::post('/', [SimulationStudentController::class, 'start']);
            Route::get('/{attempt}', [SimulationStudentController::class, 'showAttempt']);
            Route::get('/{attempt}/questions', [SimulationStudentController::class, 'questions']);
            Route::get('/{attempt}/questions/{question}', [SimulationStudentController::class, 'question']);
            Route::post('/{attempt}/answers', [SimulationStudentController::class, 'saveAnswer']);
            Route::get('/{attempt}/progress', [SimulationStudentController::class, 'progress']);
            Route::post('/{attempt}/finish', [SimulationStudentController::class, 'finish']);
            Route::get('/{attempt}/evaluation', [SimulationStudentController::class, 'evaluation']);
        });

        Route::prefix('progress')->group(function (): void {
            Route::get('/overview', [ProgressController::class, 'overview']);
            Route::get('/competencies', [ProgressController::class, 'competencies']);
            Route::get('/topics', [ProgressController::class, 'topics']);
            Route::get('/history', [ProgressController::class, 'history']);
            Route::get('/recommendations', [ProgressController::class, 'recommendations']);
        });

        Route::prefix('reports')->group(function (): void {
            Route::get('/overview', [StudentReportController::class, 'overview']);
            Route::get('/performance', [StudentReportController::class, 'performance']);
            Route::get('/history', [StudentReportController::class, 'history']);
        });
    });
});
