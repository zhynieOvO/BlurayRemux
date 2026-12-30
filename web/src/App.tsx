import { useEffect } from 'react';
import { Layout } from './components/Layout';
import { BDInfoPage } from './features/bdinfo/BDInfoPage';
import { TrackEditorPage } from './features/draft/TrackEditorPage';
import { ReviewPage } from './features/review/ReviewPage';
import { ScanPage } from './features/sources/ScanPage';
import { useRemuxWorkflow } from './useRemuxWorkflow';
import { useTheme } from './useTheme';

function App() {
  const workflow = useRemuxWorkflow();
  const { theme, toggleTheme, themeStyle, setThemeStyle } = useTheme();

  useEffect(() => {
    document.documentElement.lang = workflow.locale === 'zh' ? 'zh-CN' : 'en';
  }, [workflow.locale]);

  return (
    <Layout
      currentStep={workflow.currentStep}
      unlockedSteps={workflow.unlockedSteps}
      onSelectStep={workflow.goToStep}
      locale={workflow.locale}
      onToggleLocale={workflow.toggleLocale}
      theme={theme}
      onToggleTheme={toggleTheme}
      themeStyle={themeStyle}
      onSelectThemeStyle={setThemeStyle}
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
          onScan={() => workflow.handleScan(true)}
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
