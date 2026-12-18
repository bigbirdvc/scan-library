// Keys match the exam timestamps in the archive, independent of display order.
const summaries = {
 '2026-12-16 18.31.14': {
  title:'Two small nodules were unchanged since 2024',
  findings:[
   'The radiologist considered the 7 mm spot in the left caudate, a structure deep in the brain, probably benign. A second 6 mm nodule along the wall of the right lateral ventricle was also unchanged.',
   'The report mentions a microbleed in the right thalamus and a possible small calcium deposit near the left parietal lobe. Both hippocampi appeared normal. The report does not establish where seizures start or whether either nodule causes them.'
  ],
  note:['For neurology review','The radiologist could not fully rule out tuberous sclerosis in connection with the second nodule. This is a possibility, not a diagnosis. Ask whether the stable findings warrant further assessment or surveillance.'],
  link:['Compare the 2024 MRI','#exam-7']
 },
 '2026-10-01 14.32.04': {
  title:'A 5 mm spot overlaps a rib on the right',
  findings:[
   'The X-ray shows a small shadow over the lower right lung and the front of the sixth rib. The radiologist could not tell whether it comes from the lung or the bone. The report lists no comparison study, so it cannot establish whether the spot is new.',
   'Heart size and lung blood vessels appeared normal. The surgical wires were intact. No fluid around the lungs or collapsed lung was seen.'
  ],
  note:['Follow-up recommended','The radiologist suggested considering a low-dose chest CT. If this has not been addressed, ask the treating clinician to review the earlier X-ray and whether the same-day cardiac CT covered this area well enough.'],
  link:['Compare the 2024 X-ray','#exam-8'],
  reference:['Chest CT guidance','https://www.radiologyinfo.org/en/info/acs-incidental-pulmonary-nodule']
 },
 '2026-10-01 12.10.19': {
  title:'Coronary calcium score of 7.4',
  findings:[
   'The scoring images show a small amount of calcified plaque. The right coronary artery scored 5.8 and the left anterior descending artery scored 1.6. The left main and circumflex arteries each scored zero.',
   'The scanner labels this “minimal identifiable calcification.” The score does not give a percentage of artery narrowing. A clinician can interpret it alongside cholesterol, blood pressure and other risk factors.'
  ],
  source:'Scanner results, images 109–110 · No separate radiology PDF in this folder',
  link:['View the score table','#exam-3-109'],
  reference:['About calcium scores','https://www.radiologyinfo.org/en/info/ct_calscoring']
 },
 '2025-02-10 16.12.30': {
  title:'Platelet-rich plasma injection into the right shoulder joint',
  findings:[
   'Using ultrasound guidance, the clinician injected 5.5 mL of platelet-rich plasma (PRP) into the main shoulder joint from the back of the shoulder.',
   'The procedure was completed without an immediate complication. The report does not describe later pain relief or changes in shoulder function.'
  ],
  link:['View the shoulder MRI','#exam-6']
 },
 '2025-02-10 15.45.04': {
  title:'Injection around the right biceps tendon',
  findings:[
   'The clinician used ultrasound to guide 2 mL of medication into the sheath surrounding the biceps tendon at the shoulder. The report lists Chalocaine 1% and Shincort 10 mg.',
   'The report records a successful injection with no immediate complication. This was a separate procedure from the later injection into the shoulder joint. Long-term results were not recorded here.'
  ],
  link:['View the shoulder MRI','#exam-6']
 },
 '2025-02-10 11.34.48': {
  title:'Arthritis at the top of the shoulder and a possible labral tear',
  findings:[
   'The joint where the collarbone meets the shoulder blade showed arthritis, thickening of the joint capsule and swelling in the adjacent bone marrow. The radiologist also saw a possible tear along the lower rim of the shoulder socket (the labrum), with a 9 mm cyst beside it.',
   'Two rotator cuff tendons (supraspinatus and subscapularis) and the biceps tendon showed mild changes. There was mild inflammation of the cushioning sac above the rotator cuff. The joint cartilage was preserved, with no muscle wasting.'
  ],
  link:['View the biceps injection','#exam-5']
 },
 '2024-09-10 11.14.43': {
  title:'A small spot in the left caudate prompted follow-up',
  findings:[
   'The largest dimension of this deep brain finding was 7.6 mm. The radiologist listed several possible causes, including a glioma, damage to the protective covering of nerve fibres, or infection or inflammation. The scan did not establish a cause.',
   'The report also notes several tiny prior bleeds across both sides of the brain, a small nonspecific white matter change in the left frontal lobe and thickening of the sinus lining. Both hippocampi looked normal. No acute stroke or abnormal formation of the brain’s outer layer was seen.'
  ],
  note:['Later comparison','The original report suggested considering a contrast MRI with MR spectroscopy. In December 2026 the radiologist compared both scans and described the caudate finding as unchanged and probably benign.'],
  link:['View the 2026 MRI','#exam-1']
 },
 '2024-09-04 10.18.24': {
  title:'No lung nodule or congestion was reported',
  findings:[
   'The lungs appeared clear, with no visible fluid buildup or collapsed lung. Heart size and lung blood vessels appeared normal. The wires from prior chest surgery were intact.',
   'The radiologist recommended an annual check-up. The October 2026 X-ray later described a small spot overlapping a rib. The later report did not directly compare the two images.'
  ],
  link:['View the 2026 X-ray','#exam-2']
 }
};
function renderSummary(dateKey){
 const s=summaries[dateKey],box=$('summary');
 box.replaceChildren();box.hidden=!s;if(!s)return;
 const label=el('div','Exam summary');label.className='summary-label';
 box.append(label,el('h2',s.title));
 for(const text of s.findings)box.append(el('p',text));
 if(s.note){
  const note=el('div','');note.className='follow';
  note.append(el('b',s.note[0]),el('p',s.note[1]));box.append(note)
 }
 const source=el('div',s.source||'Source · Radiology report for this exam');
 source.className='source';box.append(source);
 const links=el('div','');links.className='related';
 for(const pair of [s.link,s.reference].filter(Boolean)){
  const a=el('a',pair[0]+' ↗');a.href=pair[1];
  if(pair[1].startsWith('#'))a.onclick=()=>window.scrollTo(0,0);
  else{a.target='_blank';a.rel='noopener noreferrer'}
  links.append(a)
 }
 const caption=el('div','AI summary for reference. Check the original record with your clinician.');
 caption.className='source';box.append(links,caption)
}
