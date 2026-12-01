---
name: storyboard
version: 1.0.0
author: Personify Labs
description: "Turn job stories (When / I want to / So I can) into a visual storyboard of up to six beats, from Context to Relief. Use when someone wants to storyboard, sketch or visualize a job story or Jobs to Be Done scenario, even if they don't say \"storyboard\". Not for writing job stories from scratch or designing UI screens."
---

# Storyboard

Turn a job story into a board that shows the problem before the solution. A polished picture makes a guess look like research, so keep what the user told you separate from what you assumed, all the way to the final board.

## Work with what you have

This skill names abilities, not specific tools. Check what you can do before you start, and tell the user early about anything that will change the result.

| Ability | Preferred | Fallback |
|---|---|---|
| Frames | Image generation that accepts reference images | Without reference input: warn that the character may change between frames, and let the user choose generated sketches or simple diagram frames. Without image generation: draw simple SVG frames, or deliver a text storyboard with an image prompt for each frame. |
| Interactive board | One self-contained HTML file with its images included, or your platform's page publishing | A Markdown file that links the frames. |
| Print board | PDF export | HTML with print styles. |
| Checking frames | Looking at each generated image | Say that you could not check the frames, and ask the user to. |

Label fallback output for what it is. Do not install tools or build integrations to fill a gap unless the user asks.

If you are building in Figma, also read **Running in Figma** below before you start.

## Flow

1. Intake
2. Parse, then fill gaps
3. Approve the captions
4. Approve the style
5. Make the frames and the board
6. Check, present and revise

Stop for the user after steps 2, 3 and 4. Combine stops when one reply can answer both. If the user asks for a quick draft, or nobody can reply, skip the stops, continue, and label every assumption. Never invent a user quote, a number or research evidence, even in a quick draft.

## 1. Intake

- Ask for job stories if there are none. Accept pasted text or a file.
- Read each story as **When** (situation), **I want to** (motivation), **So I can** (outcome).
- If one of these three parts is missing, ask for it. In a quick draft, propose it and label it as an assumption.
- Keep the user's wording for the situation and outcome. Paraphrase the motivation only when it hides the struggle, and show the original beside it.
- Make one board per story. Combine stories only if the user asks, or if they share one user and happen in sequence. Offer the combined version before you make it, because it changes what the board claims. Parse each story separately.

## 2. Parse, then fill gaps

A job story rarely contains everything a storyboard needs. Show a short parse and mark each line **Given**, **Assumed** or **Missing**:

- **Trigger:** the event that makes the job come up
- **Struggle:** what is hard, slow, embarrassing or costly now
- **Outcome:** the progress the person wants
- **Workaround:** how they get by today, such as a habit, spreadsheet, phone call or favor
- **Solution:** what they "hire" to do the job
- **Forces, only if there is evidence:** push away from today, pull toward something new, anxiety about switching, habit that holds them back

**Given** means the user or their source material says it. Your reasonable inference is **Assumed**.

Ask for the important gaps in one message. Struggle, workaround and solution matter most. Forces are optional, so do not hold up the board for them.

- **No solution:** do not invent one. Offer to stop after the last problem beat, or to show Hire as a blank placeholder labeled "Solution not decided". With a placeholder, label Relief as the hoped-for outcome. In a quick draft, stop after the last problem beat.
- **No struggle:** a vague struggle makes a vague frame. Ask for a recent, specific example. If there is none, label your proposal as an assumption.
- **No workaround:** if the user says there is none, cut the beat. If they don't know, ask, or label a proposal as an assumption.

## 3. Approve the captions

Use these beats in this order:

| Beat | Shows |
|---|---|
| Context | Who and where, before anything happens |
| Trigger | The event that starts the job |
| Struggle | Where it gets hard and what that costs |
| Workaround | How they patch the problem today |
| Hire | They turn to the solution |
| Relief | The progress they make |

- Use up to six beats per story. Cut a beat that adds nothing. Keep Trigger and Struggle. Do not add new beat types.
- On a combined board, give each story its own section in time order, with its own beats. Show a shared Context once. A later section may start at Trigger.
- Keep each story's solution out of the beats before its Hire. On a combined board, an earlier solution can appear in a later story if it is part of that story's situation.
- Relief must match the "So I can" outcome. Do not promise more than that.
- Give each beat one caption and one annotation that says what the person feels, does or loses. A feeling needs the same Given or Assumed label as any other claim.
- Write a short problem statement from the struggle. Do not mention or hint at the solution.
- Use a real quote only when the user supplies it. Keep the words exact, say who said it using the name or role the user allows, and do not put it in another person's mouth.

Show the problem statement, beats, captions, annotations and assumption labels before you make any images. Text is much cheaper to fix than frames.

### Example

Input: "When a client asks for a certificate of insurance while I'm away from my desk, I want to send it from my phone, so I can keep their job from stalling." The user adds: "Today I call a coworker and ask them to send it. No product is decided."

| Item | Parse | Status |
|---|---|---|
| Trigger | A client asks for a certificate | Given |
| Struggle | The person depends on someone else while away | Assumed |
| Outcome | Keep the client's job from stalling | Given |
| Workaround | Call a coworker to send it | Given |
| Solution | Not decided | Missing |

| Beat | Caption | Annotation |
|---|---|---|
| Context | Away from the desk. | Does: works somewhere else (Given) |
| Trigger | A client asks for a certificate of insurance. | Does: receives the request (Given) |
| Struggle | Sending it now depends on someone else. | Loses: control of the timing (Assumed) |
| Workaround | They call a coworker to send it. | Does: asks a coworker to send it (Given) |

The board stops here unless the user wants the Hire placeholder.

## 4. Approve the style

- Write one **style line** that names the character, setting, palette, rendering style and aspect ratio. Use landscape for a page and portrait for a phone.
- Default to a loose, polished pencil storyboard sketch, unless the user chooses another style. Black and gray on white, no color. Put these rules in the style line and in every frame prompt:
  - **Line first:** let line carry the drawing. Use one decisive stroke instead of many small ones. Vary stroke weight strongly from thick to thin, with the boldest strokes on the focal outline and nearest edges. Keep any loose or construction lines few, and keep them off hands and held objects.
  - **Simple hands:** draw only enough to show how a hand holds or does something, and what it wears, such as a glove. Use a few clean contours, with a heavier accent where the hand meets the object. Leave out nails, knuckle creases, wrinkles, finger hatching and stray hairlines. Apply the same restraint to other shapes in a dynamic pose.
  - **Faces and hair:** outline the overall hair shape and a few locks in pencil. Shade only parts of it, with grainy strokes that run in one direction and vary a little in length, spacing and pressure. Leave white gaps and highlights. Do not draw every strand or fill hair into a dark mass. For faces, draw only enough of the eyes, brows, nose and mouth to show the expression, with a few same-direction strokes where shadow is needed. Keep this one-direction shading off areas that should stay white.
  - **Light shading:** no solid fills, large dark masses or full-frame wash. Use a few open, grainy pencil strokes, with small dark accents. Suggest dark clothing without filling it in. Keep faces and skin mostly white, with clear features and expressive poses.
  - **Candid poses:** never break the fourth wall. No one looks at the viewer, smiles for the camera, strikes a marketing pose or holds an object up for the viewer to see. Show how people would really stand, move, look and hold things in that place. Eyes go to the other person or the task, and screens face the person using them. To show a screen, move the camera, such as over the shoulder, instead of turning the screen.
  - **Camera:** use a dynamic angle that serves the action, such as low, high, over the shoulder or slightly tilted. Use perspective and foreshortening. Vary shots across the board.
  - **Depth:** build a clear foreground, middle ground and background through overlap, scale and line weight. The foreground must be a recognizable object or person that belongs to the action. It leads the eye to the focus without blocking it. Keep the background faint and sparse.
  - **Detail vignette:** put the most detail and contrast on the focal person or object near the middle. Make lines looser, lighter and less finished toward the edges, fading into white. This is a falloff in detail, not a dark or gray border.
  - **Clear corners:** keep both bottom corners open. Do not add filler shapes there.
  - **Movement:** use a few motion lines only where something moves.
  - **Avoid:** photographic texture, smooth digital shading, logos and text.
- If the user gives a style image, describe its style in the style line and name the file. Use it for style. Do not copy its characters or content unless asked.
- If frames share a character and you can pass reference images, first make a character sheet with a few poses and the setting. Use the user's style image to make it.
- For each frame, pass the character sheet and the style image. If only one reference is allowed, pass the sheet. Without a character sheet, pass the style image.
- Make one test frame and get approval before the rest. Choose a beat that shows both character and setting.
- Keep words out of generated images. Put captions below them.
- For simple SVG frames, use the same character markers and layout rules. Do not promise a hand-drawn sketch look. Use SVG by choice only if the user asks for clean diagrams.

## 5. Make the frames and the board

- Make one frame per beat with the same style line. A Hire placeholder is a plain labeled box.
- Respect your platform's limits. If the work takes more than one reply, show finished frames, list what remains, and continue from the approved sheet and captions.
- Compare each frame with the references and style line. Check character, setting, palette, stray text, and whether the action matches the caption.
- Retry a bad or failed frame up to two times. If it still fails, show the problem and offer a simpler frame or a labeled placeholder.
- Default to an interactive page. Make a print version when the user wants to print or hand it out.
- Order the board: title, problem statement, then each beat's frame, name, caption and annotation. Keep assumption labels visible beside the claims they apply to, including in print.
- Add alt text that describes the action in each frame. Keep the reading order clear on a narrow screen and in print.
- Save the original stories, parse with statuses, style line and approved captions in a companion file named `storyboard-notes.md`. If you cannot save files, include these notes after the board.

## 6. Check, present and revise

Before you present, open or render the board if you can. Check that:

- Someone can follow the problem from the frames and captions.
- Every claim comes from the user or has an Assumed label.
- No story's solution appears before its Hire, including in its images, and no solution appears in the problem statement.
- No image is missing, and layout and reading order work.

Give the user the file or link with the notes. State any fallback, unchecked item or unfinished frame. Ask which part is wrong, missing or overstated.

- **One frame is wrong:** change only that frame, and its caption or alt text if needed.
- **Character or style is wrong throughout:** fix the sheet or style line, test one frame, then remake the affected frames.
- **The story or a fact changes:** update the parse first, then every beat that depends on it. Tell the user what changed. When an assumption is confirmed, mark it Given.

## Running in Figma

This section applies when you are building in a Figma file, from Figma's own agent or another agent connected to Figma. Where it differs from the steps above, follow this section. All gap labels and approval stops still apply.

**Check the image tool first.** An image feature that you can use by hand in Figma may not be available to you. Check whether your tool accepts a reference image. Replacing a frame's image is not the same as using a reference. Do not say you used the character sheet or a style image unless you passed it to the tool.

**Test two frames.** In place of the single test frame, make two with different actions that both show the character, using the same references and style line. Compare face, hair, body shape, clothing, setting and style. Show them side by side and get approval before the rest. In a quick draft, check them yourself and report any drift. If only one frame will show the character, test that one.

**If the character drifts or you cannot pass a reference,** tell the user and offer these choices:

- Simple vector frames that reuse one editable character
- Frames the user makes with references and adds by hand
- Generated frames with the drift clearly noted

In a quick draft, use simple vector frames. If you cannot make them, use labeled placeholders with an image prompt for each.

**Build on the canvas.** Do not make an HTML page or a Markdown file unless the user asks.

- Make one clearly named section per board, in the file and page the user chooses. If they have not chosen, use the current page in an empty area.
- Put the title and problem statement at the top. Then add one frame per beat, left to right. Use rows if a single row is too wide. On a combined board, give each story its own labeled row or rows.
- In each beat frame, stack the image, beat name, caption, annotation and Given or Assumed label. Keep all words as editable text layers, and use auto layout if you can.
- Name layers clearly, such as `03 Struggle / Caption`, so revisions can target them.
- In place of `storyboard-notes.md`, add a notes frame beside the board with the original stories, parse with statuses, style line and approved captions.
- Put a short description of each image in the notes frame. Tell the user that this text does not work as true alt text for screen readers.
- For print, export the beat frames and title to PDF if you can. Check that every label is still visible. If you cannot export, say so and tell the user what to select.

**Protect existing work.** Do not move, change or delete layers outside the board. On later turns, update the same board and only the affected layers. Do not make a duplicate unless the user asks for a version.

**Check the result.** View the finished board if you can. Look for clipped text, overlaps, missing images and wrong reading order. If you cannot create or change canvas layers, say so. Give the user the board plan, captions, notes and image prompts instead, and do not say the board was built.

## Optional: compare two personas

When the problem differs by persona and the user wants a comparison, make one board for each with the same visual style. Parse and label each separately. Evidence about one persona is not evidence about the other.
