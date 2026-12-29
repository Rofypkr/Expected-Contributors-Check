# Expected Contributors Check

## Overview

This plugin adds a required contributor-count field to the OJS submission form and validates that the declared count matches the entered contributor records both in the browser and during final submission.

## Compatibility

* **Open Journal Systems (OJS) 3.5.0** (Release `1.1.6.0`)
* *(For OJS 3.4.0 support, use release `1.0.0.0`.)*

## Features

* **Contributor Count Input:** Displays a required numeric field on the **Contributors** step of the OJS 3.5 submission wizard.
* **Step Progression Lock:** Blocks advancing past the **Contributors** step until the actual contributor count matches the expected number.
* **Server-Side Check:** Stores `expectedContributors` via the submission schema and verifies it on `Submission::validateSubmit`.
* **Locales:** Includes English (`en`) and Turkish (`tr`) translations.

## Installation

1. Download `expectedContributorsCheck-1.1.6.0.tar.gz`.
2. Log in as a Journal Manager or Site Administrator and open **Settings → Website → Plugins → Upload A New Plugin**.
3. Upload the `.tar.gz` file, click **Save**, and enable **Expected Contributors Check** under **Generic Plugins**.

## AI Contribution Disclosure & Credits

In accordance with the [PKP Policy on AI Contributions to Software](https://pkp.sfu.ca/pkp-policy-ai/):

* **Primary AI Coder:** Google Gemini (AI Assistant) generated the OJS 3.5 migration, server-side validation hooks, Vue 3 DOM integration, and Turkish localization.
* **Human-in-the-Loop & Maintainer:** Uğur Koçak (`@drugurkocak`) directed the requirements, reviewed all generated code for quality and security, and verified functionality on a live OJS 3.5.0 installation.
* **Original Author:** Dr. Rohaan (`@Rofypkr`) — original OJS 3.4 plugin architecture.

## License

Distributed under the GNU General Public License v3.0 (GPL-3.0).

## Copyright

© 2020–2030 ICR Publications Ltd (UK)
