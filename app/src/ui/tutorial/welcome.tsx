import * as React from 'react'

import { encodePathAsUrl } from '../../lib/path'
import { t, tNodes } from '../../lib/i18n'

const CodeImage = encodePathAsUrl(__dirname, 'static/code.svg')
const TeamDiscussionImage = encodePathAsUrl(
  __dirname,
  'static/github-for-teams.svg'
)
const CloudServerImage = encodePathAsUrl(
  __dirname,
  'static/github-for-business.svg'
)

export class TutorialWelcome extends React.Component {
  public render() {
    return (
      <div id="tutorial-welcome">
        <div className="header">
          <h1>{t('Welcome to GitHub Desktop')}</h1>
          <p>
            {t(
              'Use this tutorial to get comfortable with Git, GitHub, and GitHub Desktop.'
            )}
          </p>
        </div>
        <ul className="definitions">
          <li>
            <img src={CodeImage} alt={t('Html syntax icon')} />
            <p>
              {tNodes('<strong>Git</strong> is the version control system.', {
                strong: text => <strong>{text}</strong>,
              })}
            </p>
          </li>
          <li>
            <img
              src={TeamDiscussionImage}
              alt={t('People with discussion bubbles overhead')}
            />
            <p>
              {tNodes(
                '<strong>GitHub</strong> is where you store your code and collaborate with others.',
                { strong: text => <strong>{text}</strong> }
              )}
            </p>
          </li>
          <li>
            <img src={CloudServerImage} alt={t('Server stack with cloud')} />
            <p>
              {tNodes(
                '<strong>GitHub Desktop</strong> helps you work with GitHub locally.',
                { strong: text => <strong>{text}</strong> }
              )}
            </p>
          </li>
        </ul>
      </div>
    )
  }
}
