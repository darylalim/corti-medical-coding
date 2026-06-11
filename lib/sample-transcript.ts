/**
 * Sample doctor/patient consultation (~5-minute follow-up). The dialogue
 * markers ("D:" / "P:") are already stripped: the API expects clinical
 * prose, and the textarea content must be byte-identical to what is sent
 * to `codes.predict` so that evidence offsets map back onto the displayed
 * text.
 */
export const SAMPLE_TRANSCRIPT = `Good morning, Mr. Patterson. How have you been since we last met three months ago?

Mostly okay, Doctor. The shortness of breath I had been worried about has actually improved a lot since you started me on the new water pill. But I have been having some new pain in my left knee, especially when I walk down stairs.

That's good news on the breathing. Tell me more about the knee — when did it start, and how would you rate the pain on a scale of one to ten?

It started maybe four weeks ago. No specific injury that I can think of. The pain is about a five most of the time, but it gets up to a seven or eight after I have been on my feet for a while. Tylenol helps a bit. I have been avoiding the gym because of it.

Any swelling, redness, or warmth?

Some swelling at the end of the day, yes. No redness.

Okay. Any other new symptoms? Fevers, weight changes, fatigue?

My weight has been stable. Maybe a little more tired than usual but nothing dramatic.

How about your medications — still taking everything as prescribed? Any side effects?

Yes, all of them. The lisinopril, the atorvastatin, the metformin, the furosemide, and the aspirin. No side effects that I have noticed. I picked up the new prescription for furosemide forty milligrams last week.

Good. Any new allergies or reactions to flag?

No, still just the penicillin allergy. Gives me a rash if I take it.

And how about smoking and alcohol — any change?

I quit smoking eight years ago, you know that. I have a glass of red wine with dinner most nights, maybe two on weekends. Nothing else.

Sounds the same as before. Let me examine that knee. ... Okay, you have some mild effusion and tenderness along the medial joint line. No instability. I would like to get a standing X-ray of both knees today to look for early osteoarthritis. In the meantime, let's switch you from Tylenol to ibuprofen six hundred milligrams three times a day with food, for two weeks. We will reassess at that point. Continue all your other medications unchanged.

That sounds reasonable. Anything I should avoid?

Avoid high-impact exercise for now. Swimming and cycling are fine. If the swelling worsens or you develop any redness or fever, call us right away.

Will do. Thank you, Doctor.

You are welcome. See the front desk on your way out for the X-ray and a follow-up in two weeks.`;
