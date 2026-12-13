# Learning When to Write

**[Project page](https://jhyeong687.github.io/learning-when-to-write/)** · [한국어](https://jhyeong687.github.io/learning-when-to-write/ko.html) · [Lee Jin Hyeong](https://jhyeong687.github.io/)

Can a controller written during a single expert demonstration recover from errors the demonstration never encountered? This repository hosts an ongoing simulation study of rigid assembly and a proposed cable-routing experiment. The page contains original MuJoCo recordings, two method diagrams and interactive views of the measurements. It reports no hardware trials.

## Research notebook

[The second part on the line](https://jhyeong687.github.io/learning-when-to-write/notebook.html) · [두 번째 부품을 집는 시간](https://jhyeong687.github.io/learning-when-to-write/notebook-ko.html)

The notebook follows the project from a repeated grasp to the decision to test flexible cables. It connects the original motivation, the assumptions we changed, and the next experiment. The December 12–13 entries are also available as [English Markdown](notebook.md) and [Korean Markdown](notebook-ko.md).

## Assembly

We used [PLUMB-Bench task 151](https://github.com/Physical-Super-Intelligence/PLUMB_Bench/tree/da0f152da1b1da321adb6c48c5244ac048b2b662), Franka Panda and MuJoCo 3.5.0. Five high-level commands invoked the simulator’s expert routines. A hand-specified writer recorded 30 phases across 327 steps. The expert supplied phase labels and internal targets. Visual perception and autonomous discovery of the phase structure were outside this experiment.

For a given phase k, the policy evaluates the affine map Wₖx. Its 15 inputs are a constant, the tool position, the position on phase entry, elapsed steps, yaw, the shaft position and the bearing position. The seven outputs encode translation, yaw change, gripper command, speed limit and acceleration limit. Threshold tests and a transition matrix change the active phase. The page displays the action weights, including all zero entries.

| Position bias per object | Fixed | Vertical force and fixed search order | Force and torque for search direction |
| --- | ---: | ---: | ---: |
| 2 mm | 31/40 | 40/40 | 40/40 |
| 4 mm | 7/40 | 37/40 | 37/40 |

The paired example uses seed 1452001 with 4 mm bias. Both films use the same simulation time. The fixed trial ends at 22.9 s. The recovery trial ends at 28.1 s. The shorter film holds on its last frame. The entry point is close to first insertion. Use Start to see the complete trial. The separate demonstration uses seed 1451000. All captions are HTML and every MP4 contains only frames from the simulation.

The controller with recovery and its explicit rule implementation produced the same actions on 80/80 paired runs. The experiment supports contact-guided recovery. It does not establish a superiority claim for the weight representation.

## Cable pilot

We modified [EBiM Task 1](https://github.com/EBiM-Benchmark/benchmark/tree/161db49e9eafd34be31e5bdada72d8e2f796c16a/task1_mujoco) in MuJoCo 3.9.0. Both arms were held fixed and grasp and clip assistance were disabled.

* The two videos show external loads on a cable in the same fixture layout. The blue and purple markers indicate one segment and the free end. The cable colour and markers aid visibility. At 3.96 s the horizontal separations were 269.39 mm and 0.24 mm, respectively.
* In the friction diagnostic we restored the same kinematics and applied a 240 ms pulse to segment B_34 in the positive x direction. The pulse followed a squared sine. Its peak varied across the first 16 runs. The remaining eight used 0.28 N. We varied cable friction globally. The only observed external contacts with the cable were on the support surfaces. Each setting ran once. The data come directly from simulated coordinates.
* The two external-load tests probe feasibility. Neither test uses autonomous grasping or clipping.

## Protocol

This section describes planned work. Each trial will require the arm to place a cable in one C-clip, release it and keep the cable seated for 2 s. A run times out after 15 s and permits one regrasp. The intended controller will use camera estimates, wrist signals and robot state. The simulator state and true friction will be withheld from the deployed controller.

1. Verify unassisted seating and validate a geometric success judge against manual labels. Record one successful demonstration for the task.
2. Restore matched device states for eight synthesis pairs. Generate two initial motions. At 0, 100, 200 and 300 ms after grasp, simulate continuing, giving slack or regrasping. Include 50 ms of observation latency. The budget is at most 384 branches. If fewer than two pairs need different actions, revisit the hypothesis.
3. Keep any common successful action. When the cases need distinct responses, test whether they can be distinguished before the last effective intervention. A proposed rank-one update preserves the scores of a finite set of nominal feature vectors. This property is limited to the chosen layer and stored inputs.
4. Use 24 development pairs and 16 calibration pairs. Freeze the policy and judge before evaluating 192 pairs on the original fixture layout. Report 32 transfer pairs on other layouts separately.
5. Compare six controllers. Replay follows a task-relative path. Rule uses manual thresholds. RuleCF builds an explicit rule from the same branch data. Distill learns from those branches. WriteNow uses a fixed time. WriteTimed chooses a motion and a time. The primary contrast is WriteTimed versus RuleCF. Both runs in a pair must succeed without abort, timeout or external planning. Report paired success, regressions, calls, computation time, peak contact force and elapsed time. Use a two-sided exact McNemar test and a stratified paired bootstrap interval.

## Data

| File | Contents |
| --- | --- |
| [inputs.csv](data/inputs.csv) | Earlier 20-layout comparison, six input settings. Separate from the later 40-layout recovery study. |
| [score-example.csv](data/score-example.csv) | Diagnostic linear score on simulated displacements, without action-success labels |
| [weights.json](data/weights.json) | 30 recorded 7 × 15 action matrices. The nonzero field counts all entries written across the policy matrices at each checkpoint. |
| [assembly.csv](data/assembly.csv) | 400 assembly runs, 40 seeds × 2 biases × 5 controllers. The guard adds an inspection, lag uses height and motion, axial uses vertical force, wrench uses force and torque. |
| [equivalence.csv](data/equivalence.csv) | 80 comparisons with explicit rules |
| [shape.csv](data/shape.csv) | Cable point separations at 25 Hz |
| [pulses.csv](data/pulses.csv) | 24 external-load conditions and final displacements |
| [cable.csv](data/cable.csv) | Paired horizontal responses at 0.28 N sampled every 10 ms. Columns indicating disjoint intervals assume absolute errors on displacement, not measured sensor precision. |
| [design.csv](data/design.csv) | Planned settings only. The target displacement describes the initialization force target. |

## Site

Serve the root with a static HTTP server that supports byte ranges for MP4 seeking. The English and Korean pages use local fonts, data and video without external scripts. GitHub Pages serves the root of the main branch. The repository contains the project page and selected tabular data. The full simulation environment and local experiment logs are separate.

Typefaces are Newsreader, Inter and IBM Plex Mono, distributed under the licenses in [assets](assets/). Related work and links to the simulation projects are listed at the end of the [project page](https://jhyeong687.github.io/learning-when-to-write/).
