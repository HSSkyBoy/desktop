import * as React from 'react'
import { ReleaseNote, ReleaseSummary } from '../../models/release-notes'
import { UpdateStatus, updateStore } from '../lib/update-store'
import { LinkButton } from '../lib/link-button'
import { Dialog, DialogContent, DialogFooter } from '../dialog'
import { RichText } from '../lib/rich-text'
import { shell } from '../../lib/app-shell'
import { ReleaseNotesUri } from '../lib/releases'
import { OkCancelButtonGroup } from '../dialog/ok-cancel-button-group'
import { DesktopFakeRepository } from '../../lib/desktop-fake-repository'
import { SandboxedMarkdown } from '../lib/sandboxed-markdown'
import { Button } from '../lib/button'
import { Emoji } from '../../lib/emoji'
import { t } from '../../lib/i18n'

interface IReleaseNotesProps {
  readonly onDismissed: () => void
  readonly emoji: Map<string, Emoji>
  readonly newReleases: ReadonlyArray<ReleaseSummary>
  readonly underlineLinks: boolean
}

/**
 * The dialog to show with details about the newest release
 */
export class ReleaseNotes extends React.Component<IReleaseNotesProps, {}> {
  private renderList(
    releaseEntries: ReadonlyArray<ReleaseNote>,
    header: string
  ): JSX.Element | null {
    if (releaseEntries.length === 0) {
      return null
    }

    const options = new Array<JSX.Element>()

    for (const [i, entry] of releaseEntries.entries()) {
      options.push(
        <li key={i}>
          <RichText
            text={entry.message}
            emoji={this.props.emoji}
            renderUrlsAsLinks={true}
            repository={DesktopFakeRepository}
          />
        </li>
      )
    }

    return (
      <div className="section">
        <p className="header">
          <strong>{header}</strong>
        </p>
        <ul className="entries">{options}</ul>
      </div>
    )
  }

  private drawSingleColumnLayout(release: ReleaseSummary): JSX.Element {
    return (
      <div className="container">
        <div className="column">
          {this.renderList(release.bugfixes, t('Bugfixes'))}
          {this.renderList(release.enhancements, t('Enhancements'))}
          {this.renderList(release.other, t('Other'))}
        </div>
      </div>
    )
  }

  private drawTwoColumnLayout(release: ReleaseSummary): JSX.Element {
    return (
      <div className="container">
        <div className="column">
          {this.renderList(release.enhancements, t('Enhancements'))}
          {this.renderList(release.other, t('Other'))}
        </div>
        <div className="column">
          {this.renderList(release.bugfixes, t('Bugfixes'))}
        </div>
      </div>
    )
  }

  /**
   * If there is just one release, it returns it. If multiple, it merges the release notes.
   */
  private getDisplayRelease = () => {
    const { newReleases } = this.props

    const latestRelease = newReleases.at(0)
    const oldestRelease = newReleases.at(-1)

    if (
      latestRelease === undefined ||
      oldestRelease === undefined ||
      latestRelease === oldestRelease
    ) {
      return latestRelease
    }

    return {
      latestVersion: `${oldestRelease.latestVersion} - ${latestRelease.latestVersion}`,
      datePublished: `${oldestRelease.datePublished} to ${latestRelease.datePublished}`,
      enhancements: newReleases.flatMap(r => r.enhancements),
      bugfixes: newReleases.flatMap(r => r.bugfixes),
      pretext: newReleases.flatMap(r => r.pretext),
      other: [],
      thankYous: [],
    }
  }

  private renderPretext = (pretext: ReadonlyArray<ReleaseNote>) => {
    if (pretext.length === 0) {
      return
    }

    return (
      <SandboxedMarkdown
        markdown={pretext.map(p => p.message).join('\n\n---\n\n')}
        emoji={this.props.emoji}
        onMarkdownLinkClicked={this.onMarkdownLinkClicked}
        underlineLinks={this.props.underlineLinks}
        title={t('Release notes generated from markdown')}
        customCSS={`
          .markdown-body h1 { font-size: 1.35em; }
          .markdown-body h2 { font-size: 1.15em; }
          .markdown-body h3 { font-size: 1.05em; }
        `}
      />
    )
  }

  private onDismissed = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    this.props.onDismissed()
  }

  private canInstallUpdate = () => {
    const latestVersion = this.props.newReleases[0].latestVersion
    return (
      latestVersion !== __APP_VERSION__ &&
      updateStore.state.status === UpdateStatus.UpdateReady
    )
  }

  private renderButtons = () => {
    if (!this.canInstallUpdate()) {
      return (
        <Button type="submit" onClick={this.onDismissed}>
          {t('Close')}
        </Button>
      )
    }

    return (
      <OkCancelButtonGroup
        destructive={true}
        okButtonText={
          __DARWIN__ ? t('Install and Restart') : t('Install and restart')
        }
        cancelButtonText={t('Close')}
      />
    )
  }

  public render() {
    const release = this.getDisplayRelease()

    if (release === undefined) {
      return null
    }

    const {
      latestVersion,
      datePublished,
      enhancements,
      bugfixes,
      other,
      pretext,
    } = release

    const hasEntries =
      enhancements.length > 0 || bugfixes.length > 0 || other.length > 0
    const contents = hasEntries
      ? enhancements.length > 0 && bugfixes.length > 0
        ? this.drawTwoColumnLayout(release)
        : this.drawSingleColumnLayout(release)
      : null

    const dialogHeader = (
      <>
        <span className="version">
          {t('Version {{version}}', { version: latestVersion })}
        </span>
        <span className="date">{datePublished}</span>
      </>
    )

    return (
      <Dialog
        id="release-notes"
        onDismissed={this.props.onDismissed}
        onSubmit={this.updateNow}
        title={dialogHeader}
      >
        <DialogContent>
          {this.renderPretext(pretext)}
          {contents}
        </DialogContent>
        <DialogFooter>
          <LinkButton onClick={this.showAllReleaseNotes}>
            {t('View all release notes')}
          </LinkButton>
          {this.renderButtons()}
        </DialogFooter>
      </Dialog>
    )
  }

  private updateNow = () => {
    if (!this.canInstallUpdate()) {
      this.props.onDismissed()
      return
    }

    updateStore.quitAndInstallUpdate()
  }

  private showAllReleaseNotes = () => {
    shell.openInBrowser(ReleaseNotesUri)
  }

  private onMarkdownLinkClicked = (url: string) => {
    shell.openInBrowser(url)
  }
}
