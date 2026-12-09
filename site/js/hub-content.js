/* Content for the discussion-hub sections: needs, extra verses, special prayers and the Bible quiz.
   DRAFT: the prayers, "a word for you" texts and quiz questions were written for this prototype
   and must be reviewed and approved by ActiveChristianity's editors before going live.
   Verse texts are NKJV. Quiz answers were checked against the referenced passages. */

/* More NKJV verses: the assistant may only show verse text that exists in this library. */
window.AC_VERSES.push(
  { ref: 'Psalm 34:18', theme: 'Grief', text: 'The Lord is near to those who have a broken heart, and saves such as have a contrite spirit.' },
  { ref: 'Matthew 5:4', theme: 'Grief', text: 'Blessed are those who mourn, for they shall be comforted.' },
  { ref: 'Psalm 147:3', theme: 'Grief', text: 'He heals the brokenhearted and binds up their wounds.' },
  { ref: 'Mark 9:24', theme: 'Doubt', text: 'Lord, I believe; help my unbelief!' },
  { ref: 'Ephesians 4:32', theme: 'Family and relationships', text: 'And be kind to one another, tenderhearted, forgiving one another, even as God in Christ forgave you.' },
  { ref: 'James 1:19-20', theme: 'Anger', text: 'So then, my beloved brethren, let every man be swift to hear, slow to speak, slow to wrath; for the wrath of man does not produce the righteousness of God.' },
  { ref: 'Proverbs 15:1', theme: 'Anger', text: 'A soft answer turns away wrath, but a harsh word stirs up anger.' },
  { ref: 'Proverbs 3:5-6', theme: 'Purpose', text: 'Trust in the Lord with all your heart, and lean not on your own understanding; in all your ways acknowledge Him, and He shall direct your paths.' },
  { ref: 'Galatians 6:9', theme: 'Discouragement', text: 'And let us not grow weary while doing good, for in due season we shall reap if we do not lose heart.' },
  { ref: 'Isaiah 40:31', theme: 'Discouragement', text: 'But those who wait on the Lord shall renew their strength; they shall mount up with wings like eagles, they shall run and not be weary, they shall walk and not faint.' },
  { ref: 'James 4:8', theme: 'Relationship with Jesus', text: 'Draw near to God and He will draw near to you.' },
  { ref: '2 Corinthians 12:9', theme: 'Illness', text: 'My grace is sufficient for you, for My strength is made perfect in weakness.' },
  { ref: '1 John 1:9', theme: 'Guilt', text: 'If we confess our sins, He is faithful and just to forgive us our sins and to cleanse us from all unrighteousness.' },
  { ref: 'Romans 8:1', theme: 'Guilt', text: 'There is therefore now no condemnation to those who are in Christ Jesus, who do not walk according to the flesh, but according to the Spirit.' },
  { ref: 'Psalm 4:8', theme: 'Sleep', text: 'I will both lie down in peace, and sleep; for You alone, O Lord, make me dwell in safety.' },
  { ref: 'Joshua 1:9', theme: 'Courage', text: 'Have I not commanded you? Be strong and of good courage; do not be afraid, nor be dismayed, for the Lord your God is with you wherever you go.' },
  { ref: 'Lamentations 3:22-23', theme: 'Hope', text: 'Through the Lord\'s mercies we are not consumed, because His compassions fail not. They are new every morning; great is Your faithfulness.' },
  { ref: 'John 3:16', theme: 'Salvation', text: 'For God so loved the world that He gave His only begotten Son, that whoever believes in Him should not perish but have everlasting life.' },
  { ref: 'Romans 8:28', theme: 'Hard times', text: 'And we know that all things work together for good to those who love God, to those who are the called according to His purpose.' },
  { ref: 'Philippians 4:13', theme: 'Strength', text: 'I can do all things through Christ who strengthens me.' },
  { ref: 'John 14:27', theme: 'Peace', text: 'Peace I leave with you, My peace I give to you; not as the world gives do I give to you. Let not your heart be troubled, neither let it be afraid.' },
  { ref: 'Psalm 23:1', theme: 'Trust', text: 'The Lord is my shepherd; I shall not want.' },
  { ref: 'Matthew 6:33', theme: 'Purpose', text: 'But seek first the kingdom of God and His righteousness, and all these things shall be added to you.' },
  { ref: 'Romans 12:2', theme: 'Disciple life', text: 'And do not be conformed to this world, but be transformed by the renewing of your mind, that you may prove what is that good and acceptable and perfect will of God.' },
  { ref: 'Hebrews 4:15-16', theme: 'Temptation and sin', text: 'For we do not have a High Priest who cannot sympathize with our weaknesses, but was in all points tempted as we are, yet without sin. Let us therefore come boldly to the throne of grace, that we may obtain mercy and find grace to help in time of need.' },
  { ref: 'Galatians 5:22-23', theme: 'Disciple life', text: 'But the fruit of the Spirit is love, joy, peace, longsuffering, kindness, goodness, faithfulness, gentleness, self-control. Against such there is no law.' },
  { ref: '1 Thessalonians 5:16-18', theme: 'Prayer', text: 'Rejoice always, pray without ceasing, in everything give thanks; for this is the will of God in Christ Jesus for you.' },
  { ref: 'Colossians 3:23', theme: 'Work', text: 'And whatever you do, do it heartily, as to the Lord and not to men.' },
  { ref: 'Psalm 46:10', theme: 'Stillness', text: 'Be still, and know that I am God.' },
  { ref: '2 Timothy 1:7', theme: 'Fear', text: 'For God has not given us a spirit of fear, but of power and of love and of a sound mind.' },
  { ref: 'Romans 12:12', theme: 'Prayer', text: 'Rejoicing in hope, patient in tribulation, continuing steadfastly in prayer.' },
  { ref: 'Psalm 55:22', theme: 'Anxiety and worry', text: 'Cast your burden on the Lord, and He shall sustain you; He shall never permit the righteous to be moved.' },
  { ref: 'John 16:33', theme: 'Hard times', text: 'In the world you will have tribulation; but be of good cheer, I have overcome the world.' },
  { ref: 'Matthew 28:20', theme: 'Loneliness', text: 'And lo, I am with you always, even to the end of the age.' },
  { ref: 'Galatians 2:20', theme: 'Disciple life', text: 'I have been crucified with Christ; it is no longer I who live, but Christ lives in me.' },
  { ref: 'James 5:16', theme: 'Prayer', text: 'Pray for one another, that you may be healed. The effective, fervent prayer of a righteous man avails much.' }
);

/* "Find help": one calm page per need. */
window.AC_NEEDS = [
  { id: 'anxiety', name: 'Anxiety and worry', img: 'img/t-anxiety', verse: 'Philippians 4:6', reel: 'Anxiety and worry', prayer: 'anxious', reads: ['be-anxious', 'cast-care', 'bomb-threat'],
    word: 'Worry tells you everything depends on you. God invites you to bring each care to Him, one by one, with thanks for what He has already done. His peace is not the absence of problems. It is His presence in the middle of them.' },
  { id: 'temptation', name: 'Temptation and sin', img: 'img/t-temptation', verse: '1 Corinthians 10:13', reel: 'Temptation and sin', prayer: 'tempted', reads: ['victory-meaning', 'guilty-tempted', 'sanc-sin-grace'],
    word: 'Being tempted is not the same as sinning. Jesus was tempted in every way, yet without sin, and He promises a way of escape every time. You do not have to keep losing the same battle.' },
  { id: 'guilt', name: 'Guilt and shame', img: 'img/t-cross', verse: '1 John 1:9', reel: 'The cross', prayer: 'failed', reads: ['victory-possible', 'master-helping', 'sanc-justification'],
    word: 'Guilt is meant to bring you to God, not keep you away from Him. When you confess honestly, He forgives completely. Then He gives grace to live differently, so you are not stuck in the same cycle.' },
  { id: 'grief', name: 'Grief and loss', img: 'img/s-dusk', verse: 'Psalm 34:18', reel: 'Grief and loss', prayer: 'grief', reads: ['in-gods-hands', 'suffering', 'give-up'],
    word: 'Grief is not a lack of faith. Jesus wept at His friend\'s grave. God draws near to the brokenhearted, and you can bring your sorrow to Him as it is, without having to find the right words.' },
  { id: 'lonely', name: 'Loneliness', img: 'img/p-lake', verse: 'Hebrews 13:5', reel: 'Loneliness', prayer: 'night', reads: ['loneliness-grip', 'verses-loneliness', 'selfless'],
    word: 'You can feel alone in a full room. God\'s promise is personal: "I will never leave you." Loneliness often begins in our thoughts, and it can be fought there, with God\'s help and by turning toward others.' },
  { id: 'doubt', name: 'Doubt and questions', img: 'img/bg-dusk', verse: 'Mark 9:24', reel: 'Doubt and questions', prayer: 'morning', reads: ['suffering', 'sanc-justification', 'ht-truth'],
    word: 'Honest questions are welcome. A father once told Jesus, "I believe; help my unbelief," and Jesus helped him. Faith grows by bringing your doubts to God, not by hiding them.' },
  { id: 'family', name: 'Family and anger', img: 'img/s-meadow', verse: 'James 1:19-20', reel: 'Family and anger', prayer: 'family', reads: ['temper', 'parents', 'ht-together'],
    word: 'The people closest to us often see the worst in us. The Bible\'s advice is simple and hard: be quick to listen, slow to speak, slow to anger. With God\'s help, a short temper can really change.' },
  { id: 'worth', name: 'Not good enough', img: 'img/t-self', verse: 'Psalm 139:14', reel: 'Self-image', prayer: 'morning', reads: ['self-esteem', 'looking-down', 'sanc-different'],
    word: 'Comparing yourself with others will always leave you short. God made you with care and knows you fully. Your weaknesses are not the end of your story. They are where His work in you begins.' },
  { id: 'purpose', name: 'Purpose and direction', img: 'img/p-hill', verse: 'Proverbs 3:5-6', reel: 'For young people', prayer: 'new-start', reads: ['yolo', 'cost-disciple', 'sanc-monday'],
    word: 'You may not see the whole road. God asks you to trust Him with the next step and to seek His will in ordinary choices. A life lived for Him is never wasted.' },
  { id: 'weary', name: 'Tired and discouraged', img: 'img/p-mist', verse: 'Galatians 6:9', reel: 'Challenges and difficulties', prayer: 'night', reads: ['give-up', 'sanc-holy-spirit', 'victory-meaning'],
    word: 'When trying harder has stopped working, it may be time to rely on God\'s strength instead of your own. Do not lose heart. Even when you feel like giving up, God does not give up on you.' },
  { id: 'distant', name: 'Far from God', img: 'img/t-jesus', verse: 'James 4:8', reel: 'Relationship with Jesus', prayer: 'morning', reads: ['close-jesus', 'master-helping', 'sanc-presence'],
    word: 'Feeling far from God does not mean He has moved. Take one small step toward Him today: a short honest prayer, a few verses, a quiet minute. He promises to draw near to you.' },
  { id: 'illness', name: 'Illness and pain', img: 'img/s-hand', verse: '2 Corinthians 12:9', reel: 'Illness and pain', prayer: 'ill', reads: ['suffering', 'in-gods-hands', 'give-up'],
    word: 'Pain can make faith feel thin. Paul asked God three times to take his suffering away, and God answered, "My grace is sufficient for you." His strength is closest in our weakness.' }
];

/* Extra voice intros for needs that did not have one. */
Object.assign(window.AC_REELS, {
  'Grief and loss': { video: 'clouds', lines: ['If you are grieving, you do not have to be strong right now.', 'Jesus wept too.', 'The Lord is near to those who have a broken heart.', 'Bring Him your sorrow, just as it is.'] },
  'Loneliness': { video: 'clouds', lines: ['Feeling alone is one of the hardest things.', 'But God has said, "I will never leave you nor forsake you."', 'Loneliness can be fought, starting in our thoughts.', 'Here are people who found their way out.'] },
  'Doubt and questions': { video: 'light', lines: ['Do you have questions about God that will not go away?', 'You are not the first.', 'A father once said to Jesus, "I believe; help my unbelief."', 'And Jesus helped him. Bring your questions too.'] },
  'Family and anger': { video: 'light', lines: ['It is often the people we love most who see our worst.', 'Be swift to hear, slow to speak, slow to wrath.', 'A short temper is not who you have to be.', 'Here is how others found help.'] },
  'Illness and pain': { video: 'clouds', lines: ['When your body hurts, even prayer can feel hard.', 'Paul knew that feeling.', 'God told him, "My grace is sufficient for you."', 'His strength is made perfect in weakness.'] },
  'A quiet minute': { video: 'light', lines: ['Let us take a quiet minute together.', 'Breathe slowly. You do not need to say anything yet.', 'Be still, and know that I am God.', 'Bring Him what is on your heart today.', 'He hears you. He cares for you.', 'Amen.'] }
});

/* Special prayers (drafted for editorial review). */
window.AC_PRAYERS = [
  { id: 'anxious', title: 'When I\'m anxious', when: 'For worry and racing thoughts', verse: 'Philippians 4:6',
    text: ['Father, my mind is full and my heart is restless.', 'I bring You the things I cannot control: (name them). I let them go into Your hands.', 'Thank You that You care for me, and that You have helped me before.', 'Give me Your peace, which is greater than my understanding, and guard my heart and my thoughts in Christ Jesus.', 'Help me take the next step in faith instead of fear. Amen.'] },
  { id: 'exam', title: 'Before an exam or interview', when: 'For focus and calm', verse: 'Colossians 3:23',
    text: ['Lord, I have prepared as well as I can. Now I trust You with the rest.', 'Give me a clear mind and a calm heart.', 'Help me to remember what I have learned and to answer honestly.', 'Whatever the result, let me do this work heartily, as for You, and keep my worth in You and not in a grade. Amen.'] },
  { id: 'ill', title: 'For someone who is ill', when: 'For healing and strength', verse: 'James 5:16',
    text: ['Father, I pray for (name). You know their body and their fears better than anyone.', 'Please bring healing, and give wisdom to those caring for them.', 'Be close to them in the long nights and the hard days.', 'Give them Your peace and the strength to trust You, and help me to be a true support. Amen.'] },
  { id: 'grief', title: 'In grief', when: 'When you have lost someone', verse: 'Psalm 34:18',
    text: ['Lord, it hurts, and I do not have many words.', 'Thank You that You are near to the brokenhearted.', 'Hold me in this sorrow. Comfort the others who are grieving with me.', 'Thank You for every good memory. Help me to carry this loss with You, one day at a time. Amen.'] },
  { id: 'new-start', title: 'A new start', when: 'New job, new home, new school', verse: 'Joshua 1:9',
    text: ['Father, I am starting something new, and I feel both hope and fear.', 'Go before me. Help me to be faithful in small things and kind to the people I meet.', 'Show me how to serve You here.', 'Thank You that You are with me wherever I go. Amen.'] },
  { id: 'night', title: 'A sleepless night', when: 'When rest will not come', verse: 'Psalm 4:8',
    text: ['Lord, it is late and my thoughts will not settle.', 'I give You the worries of today and the plans for tomorrow.', 'You never sleep, so I do not need to keep watch.', 'Let me lie down in peace and sleep, because You alone make me dwell in safety. Amen.'] },
  { id: 'family', title: 'For my family', when: 'For home and the people closest to you', verse: 'Ephesians 4:32',
    text: ['Father, thank You for my family, with all our strengths and weaknesses.', 'Where there is tension, give us patience. Where there is hurt, help us forgive as You have forgiven us.', 'Help me to be quick to listen and slow to anger at home.', 'Protect us and draw each of us closer to You. Amen.'] },
  { id: 'tempted', title: 'When I\'m tempted', when: 'In the moment of temptation', verse: '1 Corinthians 10:13',
    text: ['Lord Jesus, You were tempted in every way, yet without sin. You understand me.', 'I do not want to give in. Show me the way of escape You have promised.', 'Give me the strength of Your Spirit to say no, and the grace to choose what pleases You.', 'Thank You that this is a chance to overcome. Amen.'] },
  { id: 'failed', title: 'When I\'ve failed', when: 'For guilt and a fresh start', verse: '1 John 1:9',
    text: ['Father, I have done wrong, and I will not hide it from You: (say it honestly).', 'I am sorry. Thank You that when I confess, You forgive and cleanse me.', 'I do not want to keep living this way. Give me grace to change, not only to be forgiven.', 'Help me to put things right where I can. Amen.'] },
  { id: 'morning', title: 'Morning prayer', when: 'To begin the day with God', verse: 'Lamentations 3:22-23',
    text: ['Good morning, Lord. Thank You that Your mercies are new this morning.', 'I give You this day: my plans, my words and my reactions.', 'Show me where I can serve someone today.', 'When I am tempted to be impatient or proud, remind me to follow You. Amen.'] },
  { id: 'evening', title: 'Evening prayer', when: 'To end the day in peace', verse: 'Psalm 4:8',
    text: ['Lord, thank You for today, for the good moments and the hard ones.', 'Forgive me where I fell short, and help me learn from it.', 'I leave in Your hands what is still unfinished.', 'Give me rest tonight and a willing heart tomorrow. Amen.'] }
];

/* Bible quiz pool (drafted for editorial review). 5 questions a day, chosen by date. */
window.AC_QUIZ = [
  { q: 'Who was swallowed by a great fish?', a: ['Jonah', 'Elijah', 'Peter', 'Noah'], c: 0, ref: 'Jonah 1:17', note: 'Jonah ran from God, but God did not give up on him.' },
  { q: 'In which town was Jesus born?', a: ['Nazareth', 'Bethlehem', 'Jerusalem', 'Capernaum'], c: 1, ref: 'Matthew 2:1', note: 'Jesus grew up in Nazareth, but He was born in Bethlehem.' },
  { q: 'Which disciple denied Jesus three times?', a: ['John', 'Thomas', 'Peter', 'Andrew'], c: 2, ref: 'Luke 22:61', note: 'Peter wept bitterly, and Jesus later restored him.' },
  { q: 'What was Jesus\' first sign in John\'s Gospel?', a: ['Healing a blind man', 'Walking on water', 'Turning water into wine', 'Feeding the 5,000'], c: 2, ref: 'John 2:11', note: 'It happened at a wedding in Cana of Galilee.' },
  { q: 'Which of these is NOT listed as a fruit of the Spirit?', a: ['Joy', 'Wisdom', 'Self-control', 'Kindness'], c: 1, ref: 'Galatians 5:22-23', note: 'Love, joy, peace, longsuffering, kindness, goodness, faithfulness, gentleness, self-control.' },
  { q: '"Be anxious for nothing" comes from which letter?', a: ['Romans', 'Philippians', 'James', 'Hebrews'], c: 1, ref: 'Philippians 4:6', note: 'Paul wrote it while in prison.' },
  { q: 'How many apostles did Jesus choose?', a: ['Seven', 'Ten', 'Twelve', 'Seventy'], c: 2, ref: 'Luke 6:13', note: 'He also sent out seventy others later.' },
  { q: 'Who climbed a tree to see Jesus?', a: ['Zacchaeus', 'Nicodemus', 'Bartimaeus', 'Lazarus'], c: 0, ref: 'Luke 19:4', note: 'A meeting with Jesus changed this tax collector\'s whole life.' },
  { q: 'In the parable of the lost son, what animals did he end up feeding?', a: ['Sheep', 'Goats', 'Swine', 'Camels'], c: 2, ref: 'Luke 15:15', note: 'Then he came to himself and went home to his father.' },
  { q: 'Who was thrown into the den of lions?', a: ['Daniel', 'Joseph', 'Jeremiah', 'Samson'], c: 0, ref: 'Daniel 6:16', note: 'Daniel kept praying, even when it was forbidden.' },
  { q: 'Which disciple said he would not believe until he saw Jesus\' wounds?', a: ['Philip', 'Thomas', 'Matthew', 'James'], c: 1, ref: 'John 20:25', note: 'When he saw Jesus, he said, "My Lord and my God!"' },
  { q: 'What does God provide with every temptation, according to 1 Corinthians 10:13?', a: ['A warning', 'A way of escape', 'A punishment', 'A reward'], c: 1, ref: '1 Corinthians 10:13', note: 'God is faithful and will not let you be tempted beyond what you can bear.' },
  { q: 'What did Jesus use to feed five thousand men?', a: ['Seven loaves', 'Five loaves and two fish', 'Twelve baskets of bread', 'Manna'], c: 1, ref: 'Matthew 14:17-21', note: 'Twelve baskets were left over.' },
  { q: 'What was Paul called before his conversion?', a: ['Simon', 'Saul', 'Silas', 'Stephen'], c: 1, ref: 'Acts 13:9', note: 'He met Jesus on the road to Damascus.' },
  { q: 'Where was Jesus baptized?', a: ['The Sea of Galilee', 'The Jordan River', 'The Pool of Siloam', 'The Dead Sea'], c: 1, ref: 'Matthew 3:13', note: 'John the Baptist baptized Him.' },
  { q: 'Who was the mother of the prophet Samuel?', a: ['Ruth', 'Sarah', 'Hannah', 'Rachel'], c: 2, ref: '1 Samuel 1:20', note: 'Hannah prayed for a son and gave him back to the Lord.' },
  { q: 'James says we should be swift to do what?', a: ['Speak', 'Hear', 'Judge', 'Answer'], c: 1, ref: 'James 1:19', note: 'Swift to hear, slow to speak, slow to wrath.' },
  { q: 'Who defeated Goliath?', a: ['Saul', 'Jonathan', 'David', 'Samuel'], c: 2, ref: '1 Samuel 17:50', note: 'David trusted God, not armour.' },
  { q: 'In the Sermon on the Mount, who "shall be comforted"?', a: ['The meek', 'Those who mourn', 'The merciful', 'The peacemakers'], c: 1, ref: 'Matthew 5:4', note: 'Blessed are those who mourn, for they shall be comforted.' },
  { q: 'Who was the first king of Israel?', a: ['David', 'Solomon', 'Saul', 'Samuel'], c: 2, ref: '1 Samuel 10:1', note: 'Samuel anointed Saul as king.' },
  { q: 'How many books are in the New Testament?', a: ['27', '39', '66', '12'], c: 0, ref: 'Matthew to Revelation', note: '39 in the Old Testament, 66 in the whole Bible.' },
  { q: '"I can do all things through Christ who strengthens me" is in which book?', a: ['Philippians', 'Galatians', 'Ephesians', 'Colossians'], c: 0, ref: 'Philippians 4:13', note: 'Paul had learned to be content in every situation.' },
  { q: 'What did Jesus call the greatest commandment?', a: ['Keep the Sabbath', 'Love the Lord your God with all your heart', 'Do not steal', 'Honour your parents'], c: 1, ref: 'Matthew 22:37-38', note: 'The second is like it: love your neighbour as yourself.' },
  { q: 'Who led the Israelites out of Egypt?', a: ['Abraham', 'Joshua', 'Moses', 'Aaron'], c: 2, ref: 'Exodus 3:10', note: 'God called Moses from a burning bush.' },
  { q: 'What did Jesus say to the storm on the sea?', a: ['"Be gone!"', '"Peace, be still!"', '"Wait for Me!"', '"Do not fear!"'], c: 1, ref: 'Mark 4:39', note: 'The wind ceased and there was a great calm.' },
  { q: 'Which book of the Bible comes first?', a: ['Exodus', 'Genesis', 'Psalms', 'Matthew'], c: 1, ref: 'Genesis 1:1', note: '"In the beginning God created the heavens and the earth."' },
  { q: 'Who wrote the letters to Timothy?', a: ['Peter', 'John', 'Paul', 'Luke'], c: 2, ref: '1 Timothy 1:1-2', note: 'Paul called Timothy his true son in the faith.' },
  { q: 'What does Psalm 23 begin with?', a: ['"The Lord is my light"', '"The Lord is my shepherd"', '"The Lord is my rock"', '"The Lord is my refuge"'], c: 1, ref: 'Psalm 23:1', note: '"The Lord is my shepherd; I shall not want."' },
  { q: 'Who betrayed Jesus for thirty pieces of silver?', a: ['Judas Iscariot', 'Pontius Pilate', 'Caiaphas', 'Barabbas'], c: 0, ref: 'Matthew 26:14-15', note: 'Jesus still called him "friend" in the garden.' },
  { q: 'What is the last book of the Bible?', a: ['Jude', 'Revelation', 'Malachi', 'Acts'], c: 1, ref: 'Revelation 22:21', note: 'It ends with the grace of the Lord Jesus.' }
];
