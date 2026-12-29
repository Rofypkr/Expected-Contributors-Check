<?php

namespace APP\plugins\generic\expectedContributorsCheck;

use APP\core\Application;
use APP\submission\Submission;
use PKP\config\Config;
use PKP\context\Context;
use PKP\plugins\GenericPlugin;
use PKP\plugins\Hook;
use PKP\template\TemplateManager;
use stdClass;

class ExpectedContributorsCheckPlugin extends GenericPlugin
{
    public function register($category, $path, $mainContextId = null): bool
    {
        $success = parent::register($category, $path, $mainContextId);

        if (!Config::getVar('general', 'installed') || defined('RUNNING_UPGRADE')) {
            return $success;
        }

        if ($success && $this->getEnabled($mainContextId)) {
            Hook::add('Schema::get::submission', [$this, 'addSubmissionSchema']);
            Hook::add('TemplateManager::display', [$this, 'handleTemplateDisplay']);
            Hook::add('Submission::validateSubmit', [$this, 'validateSubmission']);
        }

        return $success;
    }

    /**
     * Register expectedContributors on the Submission schema so OJS persists it via REST API.
     */
    public function addSubmissionSchema(string $hookName, array $args): bool
    {
        /** @var stdClass $schema */
        $schema = $args[0];

        $schema->properties->expectedContributors = (object) [
            'type' => 'integer',
            'apiSummary' => true,
            'validation' => ['nullable', 'integer', 'min:1'],
        ];

        return false;
    }

    /**
     * Inject localized strings, API endpoint details, and JS on the submission wizard.
     */
    public function handleTemplateDisplay(string $hookName, array $args): bool
    {
        /** @var TemplateManager $templateMgr */
        $templateMgr = $args[0];
        $request = Application::get()->getRequest();

        $page = $request->getRequestedPage();
        $op = $request->getRequestedOp();

        if ($page === 'submission' && ($op === 'index' || $op === 'wizard')) {
            $context = $request->getContext();
            $apiUrl = $context
                ? $request->getDispatcher()->url($request, Application::ROUTE_API, $context->getPath(), 'submissions')
                : '';

            $config = [
                'apiUrl' => $apiUrl,
                'locale' => [
                    'label' => __('plugins.generic.expectedContributorsCheck.label'),
                    'required' => __('common.required'),
                    'invalid' => __('plugins.generic.expectedContributorsCheck.invalid'),
                    'mismatch' => __('plugins.generic.expectedContributorsCheck.mismatch'),
                    'match' => __('plugins.generic.expectedContributorsCheck.match'),
                ],
            ];

            $templateMgr->addJavaScript(
                'expectedContributorsCheckConfig',
                'window.expectedContributorsCheckConfig = ' . json_encode(
                    $config,
                    JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP
                ) . ';',
                [
                    'inline' => true,
                    'contexts' => 'backend',
                ]
            );

            $templateMgr->addJavaScript(
                'expectedContributorsCheck',
                $request->getBaseUrl() . '/' . $this->getPluginPath() . '/js/expectedContributorsCheck.js',
                [
                    'contexts' => 'backend',
                ]
            );
        }

        return false;
    }

    /**
     * Server-side check on final submission so client-side validation cannot be bypassed.
     */
    public function validateSubmission(string $hookName, array $args): bool
    {
        /** @var array $errors */
        $errors = &$args[0];
        /** @var Submission $submission */
        $submission = $args[1];
        /** @var Context $context */
        $context = $args[2];

        $expected = (int) $submission->getData('expectedContributors');
        $publication = $submission->getCurrentPublication();
        $authors = $publication ? $publication->getData('authors') : [];
        $actual = is_iterable($authors) ? count($authors) : 0;

        if ($expected < 1) {
            $errors['contributors'][] = __('plugins.generic.expectedContributorsCheck.serverRequired');
            return false;
        }

        if ($actual !== $expected) {
            $errors['contributors'][] = __(
                'plugins.generic.expectedContributorsCheck.mismatch',
                [
                    'expected' => $expected,
                    'actual' => $actual,
                ]
            );
        }

        return false;
    }

    public function getDisplayName(): string
    {
        return __('plugins.generic.expectedContributorsCheck.name');
    }

    public function getDescription(): string
    {
        return __('plugins.generic.expectedContributorsCheck.description');
    }
}
