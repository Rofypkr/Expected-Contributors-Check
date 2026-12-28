# Expected Contributors Check

## Plugin Overview

This plugin enhances the submission workflow by introducing a mandatory author-count selection in the submission form. Authors are required to specify the total number of authors, and the system enforces the completion of author metadata—both on the client side and during final server-side submission validation—to match the declared number. This ensures completeness, accuracy, and consistency of authorship information at the point of submission.

The plugin is particularly useful for journals that require strict control over authorship data and wish to prevent incomplete or inconsistent author listings.

## Compatibility

The latest release of this plugin (`1.1.6.0`) is compatible with the following PKP applications:

* Open Journal Systems (OJS) 3.5.0

*(For OJS 3.4.0 compatibility, refer to release `1.0.0.0`.)*

## Features

* **Interactive Contributor Count Field:** Adds a required numeric input on the **Contributors** step of the OJS 3.5 submission wizard with real-time match/mismatch feedback.
* **Step Progression Guard:** Prevents advancing past the **Contributors** step until the listed contributors match the expected count.
* **Server-Side Validation:** Persists the expected contributor count on the submission record and validates it on `Submission::validateSubmit` so checks cannot be bypassed.
* **Localization:** Includes English (`en`) and Turkish (`tr`) translations.

## Installation

### Option 1: Via OJS Plugin Gallery / Upload (Recommended)
1. Download the `expectedContributorsCheck-1.1.6.0.tar.gz` release archive.
2. Log in as a Journal Manager or Site Administrator.
3. Navigate to **Settings → Website → Plugins → Upload A New Plugin**.
4. Select the `.tar.gz` file and click **Save**.
5. Enable **Expected Contributors Check** from the **Generic Plugins** list.

### Option 2: Manual Installation
1. Extract the `expectedContributorsCheck` folder into your OJS installation directory under:
   ```text
   plugins/generic/expectedContributorsCheck
   ```
2. Log in as a Journal Manager or Site Administrator, navigate to **Settings → Website → Plugins**, and enable **Expected Contributors Check** under **Generic Plugins**.

## License

This plugin is distributed under the GNU General Public License v3.0 (GPL-3.0).

## Copyright

© 2020–2030 ICR Publications Ltd (UK)
