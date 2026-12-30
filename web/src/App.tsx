import { Languages, Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { Brand } from './components/Brand';
import { getMessages } from './i18n';
import { Button } from './components/Button';
import { Layout } from './components/Layout';
import { ThemeToggle } from './components/ThemeToggle';
import { LoginPage } from './features/auth/LoginPage';
import { BDInfoPage } from './features/bdinfo/BDInfoPage';
import { TrackEditorPage } from './features/draft/TrackEditorPage';
import { ReviewPage } from './features/review/ReviewPage';
import { ScanPage } from './features/sources/ScanPage';
import { useRemuxWorkflow } from './useRemuxWorkflow';
import { useTheme } from './useTheme';

function App() {
  const workflow = useRemuxWorkflow();
  const { theme, toggleTheme } = useTheme();
  const text = getMessages(workflow.locale);

  useEffect(() => {
    document.documentElement.lang = workflow.locale === 'zh' ? 'zh-CN' : 'en';
  }, [workflow.locale]);

  if (workflow.authStatus === 'checking') {
    return (
      <main className="auth-shell grid place-items-center" aria-busy="true">
        <Loader2 className="mx-auto my-auto h-5 w-5 animate-spin text-blue-600 dark:text-blue-300" aria-hidden="true" />
      </main>
    );
  }

  if (workflow.currentStep === 'login') {
    return (
      <div className="auth-shell">
        <header className="auth-shell__toolbar">
          <Brand name={text.layout.appTitle} />
          <div className="workbench__tools">
            <ThemeToggle theme={theme} locale={workflow.locale} onToggle={toggleTheme} />
            <Button variant="ghost" size="sm" onClick={workflow.toggleLocale}>
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{text.layout.localeToggle}</span>
            </Button>
          </div>
        </header>
        <LoginPage locale={workflow.locale} onSuccess={workflow.handleLogin} error={workflow.loginError} />
      </div>
    );
  }

  return (
    <Layout
      currentStep={workflow.currentStep}
      locale={workflow.locale}
      onToggleLocale={workflow.toggleLocale}
      theme={theme}
      onToggleTheme={toggleTheme}
      onBackToScan={workflow.handleStartNextRemux}
      backToScanDisabled={workflow.currentJob?.status === 'running'}
      showViewActiveJob={workflow.currentJob?.status === 'running' && workflow.currentStep !== 'review'}
      onViewActiveJob={workflow.openActiveJob}
      context={workflow.layoutContext}
    >
      {workflow.step === 'scan' ? (
        <ScanPage
          locale={workflow.locale}
          loading={workflow.scanning}
          error={workflow.scanError}
          sources={workflow.sources}
          selectedSourceId={workflow.selectedSourceId}
          remuxedSourceIds={workflow.remuxedSourceIds}
          deletingSourceId={workflow.deletingSourceId}
          onScan={workflow.handleScan}
          onSelectSource={workflow.handleSourceSelect}
          onDeleteSource={workflow.handleDeleteSource}
          onNext={() => workflow.goToStep('bdinfo')}
        />
      ) : null}

      {workflow.step === 'bdinfo' && workflow.selectedSource ? (
        <BDInfoPage
          locale={workflow.locale}
          source={workflow.selectedSource}
          bdinfoText={workflow.bdinfoText}
          parsed={workflow.parsedBDInfo}
          error={workflow.bdinfoError}
          loading={workflow.parsingBDInfo}
          onBack={() => workflow.goToStep('scan')}
          onTextChange={workflow.setBdinfoText}
          onSubmit={workflow.handleParseBDInfo}
        />
      ) : null}

      {workflow.step === 'editor' && workflow.draft ? (
        <TrackEditorPage
          locale={workflow.locale}
          draft={workflow.draft}
          warnings={workflow.resolveWarnings}
          filenamePreview={workflow.filenamePreview}
          outputFilename={workflow.outputFilename}
          filenameEdited={workflow.filenameEdited}
          onFilenameChange={workflow.updateOutputFilename}
          onResetFilename={workflow.resetOutputFilename}
          onChange={workflow.updateDraft}
          onBack={() => workflow.goToStep('bdinfo')}
          onNext={() => workflow.goToStep('review')}
        />
      ) : null}

      {workflow.step === 'review' &&
      ((workflow.selectedSource && workflow.parsedBDInfo && workflow.draft) || workflow.currentJob) ? (
        <ReviewPage
          locale={workflow.locale}
          source={workflow.selectedSource}
          bdinfo={workflow.parsedBDInfo}
          draft={workflow.draft}
          outputFilename={workflow.outputFilename || workflow.filenamePreview}
          outputPath={workflow.outputPath}
          submitting={workflow.submittingJob}
          stoppingJob={workflow.stoppingJob}
          startDisabled={workflow.currentJob?.status === 'running'}
          submitError={workflow.submitError}
          overwriteConflictPath={workflow.overwriteConflictPath}
          currentJob={workflow.currentJob}
          currentLog={workflow.currentJobLog}
          onBack={() => workflow.goToStep('editor')}
          onStartNextRemux={workflow.handleStartNextRemux}
          onStopCurrentJob={workflow.handleStopCurrentJob}
          onSubmit={workflow.handleSubmitJob}
          onConfirmOverwrite={() => workflow.handleSubmitJob({ overwrite: true })}
          onCancelOverwrite={workflow.clearOverwriteConflict}
        />
      ) : null}
    </Layout>
  );
}

export default App;
