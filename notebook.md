# The second part on the line

Lee Jin Hyeong · 2026.12.12–13 · [Learning When to Write](https://jhyeong687.github.io/learning-when-to-write/index.html)

What should a robot keep from a successful assembly? Following that question took me from the cost of a repeated grasp to a test of recovery on flexible cables.

## 01　Picking up the second part

2026.12.12

When I started looking for a use for weight-space programming in robotics, I kept coming back to the second part on an assembly line. An agent that can interpret an unfamiliar instruction and pick up a new object could be useful on the first part. When the next identical part arrives at the same station, why wait for another model response and pay for the same decision again?

My guess was that the repetitive part would end up running on hand-written rules or a local vision-language-action model. Reliability still bothered me. A 99% success rate sounds good on a benchmark. If that rate holds over a thousand cycles, someone may still have to step in ten times.

That led me to deliberate overfitting. Fix the workcell and the order of operations, leave in the variations that actually occur between parts, and see how much of a single successful run can be reused.

## 02　Writing a controller during the first cycle

2026.12.12

The simplest idea was to replay a successful motion. Move the part a few millimeters and the gripper reaches for the spot where it used to be. My first sketch had a small library of reliable paths, with the choice between them written directly into the policy weights. That left a practical question. Who builds the library, and when?

I imagined an agent taking three minutes to pick up a part. While the robot was still reaching for it, we could start turning completed phases into a controller for the next part. This gave weight-space programming a specific job on the line.

Three minutes was a thought experiment. The clock I want to measure starts when the first part is finished and stops when the controller for the next part is ready to use. An hour of validation would change the economics even if local inference took microseconds.

[Assembly pipeline](https://jhyeong687.github.io/learning-when-to-write/index.html#method)

## 03　What the robot still needs after one demonstration

2026.12.12

I started with PLUMB task 151 in MuJoCo. Insert a shaft, seat a bearing, then close the vise. Five high-level commands invoked expert routines. At each phase change the writer recorded how the tool should move relative to the parts. The last of 30 writes landed at step 320 of a 327-step run.

I wanted to watch the weights appear because I wanted to explain exactly what we had kept. The eighteenth matrix, written at step 215, is a useful example. Its x correction gives the shaft position a coefficient of +1 and the bearing position a coefficient of −1. Move both parts by 1 mm in the same direction and the changes cancel.

Would we still need part positions at runtime? On the first 20 layouts, tool feedback with fixed targets from the demonstration gave one success. Providing the positions of both parts gave twenty. The phrase “one demonstration” needs a description of what the controller keeps receiving on every step afterward.

The simulator supplied the coordinates. The expert routines supplied the phase labels and targets, and we chose the reference frames. Learning all of that from a single video remains an open problem here.

[Inspect write 18](https://jhyeong687.github.io/learning-when-to-write/index.html?write=18#demonstration) · [120 input trials](https://jhyeong687.github.io/learning-when-to-write/data/inputs.csv)

## 04　What 37 successes could not tell me

2026.12.12

I wanted to know what happened when the coordinates were slightly off. In a separate experiment we added a 4 mm observation bias in each of 40 layouts. Sometimes the shaft caught and the robot proceeded to close the vise anyway. Watching the last motion alone would miss the failure.

We compared the vertical wrist signal with the first demonstration before releasing the part. If it appeared stuck, the robot kept its grip, lifted and tried nearby positions. The count went from 7 successes to 37. Recovery rescued 31 of the 33 failures and spoiled one run that had worked before.

Recovered **31** · Stayed successful **6** · Regressed **1** · Still failed **2**

The next comparison changed the direction of the project. We expressed the same recovery routine as explicit rules and ran 80 comparisons across the 2 mm and 4 mm settings. The actions matched the weight-based version at every step.

Recovery helped. I still could not attribute a gain to representing it in weights. In the next comparison, the rule controller should get the same simulated examples. I want to see which approach handles a new condition with fewer changes and fewer regressions.

[Paired trials](https://jhyeong687.github.io/learning-when-to-write/index.html#assembly) · [80 rule comparisons](https://jhyeong687.github.io/learning-when-to-write/data/equivalence.csv)

## 05　The workcell stays put. The cable moves.

2026.12.12

I wanted to keep the original constraint. The station should perform one job repeatedly, but something about every part should still demand a decision. Automotive wiring seemed like a good fit. The pegs and clips stay in place while the slack in a cable can fall differently every time.

With the arms stationary in EBiM, we pulled the same section of cable to either side and let it settle. The two tips ended just 0.24 mm apart in the plane of the board. The same interior point ended 269.39 mm apart. Part positions had been useful in assembly, but a tip coordinate missed most of the change in shape.

That suggested the reverse experiment. Start with identical shapes and vary only friction. How soon could the robot tell the difference?

[Cable recordings](https://jhyeong687.github.io/learning-when-to-write/index.html#cable) · [Point distances](https://jhyeong687.github.io/learning-when-to-write/data/shape.csv)

## 06　Different readings can lead to the same decision

2026.12.12

We ran 24 short external-load tests. In two layouts with a 0.28 N peak, friction changed horizontal displacement by about 2.58–2.90 mm after 0.24 seconds. That difference projected to just 0.55–0.62 pixels in the default overhead view. I could read the coordinates straight from the simulator. A camera would have to resolve that motion.

Even exact readings left a problem when I carried a threshold from one setup into another. A cutoff of 1.662 mm separated the two responses in scene 151. With a smaller friction contrast in scene 907, the responses were 1.581 mm and 0.449 mm. They were clearly different, yet both fell below the cutoff. This was a classification exercise. We still do not know which motion would seat either cable.

I started separating two questions. When are the readings distinct enough given sensor error? At which moments can a change of motion still finish the task? Precise sensing is little help if those times never overlap. Could changing the direction of the initial lift make the difference show up sooner?

[Threshold calculation](https://jhyeong687.github.io/learning-when-to-write/data/score-example.csv) · [24 pulse tests](https://jhyeong687.github.io/learning-when-to-write/data/pulses.csv)

## 07　The test I want to run next

2026.12.13

Looking back at the first sketch, I may not need a library of paths at all. If the same motion seats both cables despite the difference in friction, there is little reason to classify them. I need to know how often the correct action actually changes.

So far the cable has moved under external loads. Next, the robot needs to grasp it, seat it in a C-clip and release it for two seconds without assistance. After one successful demonstration, we can restore eight pairs of matched starting states and try continuing, giving slack and regrasping.

If fewer than two pairs require different actions, I will revisit the premise before scaling up. Where the actions do differ, I want to vary the initial lift and record when the sensors distinguish the cases and when a change of action can still succeed.

I am still thinking about those three minutes. Could we write the recovery into the weights while making the first part? On subsequent parts, how often would the local controller need to call the agent back? Those measurements would bring us back to the time and cost that started the project.

[Proposed experiment](https://jhyeong687.github.io/learning-when-to-write/index.html#protocol) · [Planned settings](https://jhyeong687.github.io/learning-when-to-write/data/design.csv)

---

Reconstructed from research discussions and MuJoCo records on December 12–13. Autonomous cable seating is still at the planning stage.
