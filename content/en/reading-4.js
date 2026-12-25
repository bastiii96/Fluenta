/* Lese- und Hörtexte C1 und Ergänzung A1/A2 (2.10.0). listen: 1 = Hörtext. Format: docs/06 */
Fluenta.pack({
id: "reading-4", title: "Lese- und Hörtexte, Ergänzung A1, A2 und C1",
reads: [
{id:"r-a1-8", lv:"A1", rub:"smalltalk", listen:1, title:"Two new people",
text:`Leo: Hello! I'm Leo. What's your name?
Mia: Hi, Leo. My name is Mia.
Leo: Where are you from, Mia?
Mia: I'm from Spain, but I live here now. And you?
Leo: I'm from this town. How old are you?
Mia: I'm twenty-two. And this is my dog, Rocky. He's three!`,
q:[
{id:"r:r-a1-8:0",q:"Where is Mia from?",o:["Spain","This town","Germany"],w:["","Das ist Leo.","Deutschland sagt niemand."]},
{id:"r:r-a1-8:1",q:"How old is Mia?",o:["22","23","32"],w:["","Sie sagt twenty-two.","twenty = 20, thirty = 30. Sie sagt twenty-two."]},
{id:"r:r-a1-8:2",q:"Who is Rocky?",o:["Mia's dog","Leo's dog","Mia's brother"],w:["","Mia sagt: this is my dog.","Rocky ist ein Hund."]}
]},
{id:"r-a1-9", lv:"A1", rub:"alltag", listen:1, title:"The blue jacket",
text:`Man: Good morning. Can I help you?
Eva: Yes, please. How much is this blue jacket?
Man: It's forty pounds.
Eva: Have you got it in green?
Man: No, sorry. We've got blue, black and red.
Eva: OK. I like the black one. Can I pay by card?
Man: Of course. Here you are.`,
q:[
{id:"r:r-a1-9:0",q:"How much is the jacket?",o:["£40","£14","£44"],w:["","forty (40) wird vorn betont, fourteen (14) hinten.","Er sagt nur forty."]},
{id:"r:r-a1-9:1",q:"Which colour have they not got?",o:["Green","Black","Red"],w:["","Schwarz gibt es: We've got blue, black and red.","Rot gibt es."]},
{id:"r:r-a1-9:2",q:"Which jacket does Eva take?",o:["The black one","The blue one","The red one"],w:["","Nach der blauen fragt sie nur.","Sie sagt: I like the black one."]}
]},
{id:"r-a1-10", lv:"A1", rub:"reisen", title:"My town",
text:`I live in a small town by the sea. There is an old church in the centre, and there are three cafés next to it. The best café is Molly's. You can sit outside and look at the boats.
There isn't a cinema, but there is a small theatre behind the library. The train station is near the harbour. You can walk from the station to the beach in ten minutes.
There are a lot of tourists in summer. In winter, it is very quiet. I like it then!`,
q:[
{id:"r:r-a1-10:0",q:"What isn't there in the town?",o:["A cinema","A theatre","A library"],w:["","Es gibt ein kleines Theater.","Das Theater ist hinter der Bibliothek."]},
{id:"r:r-a1-10:1",q:"Where are the cafés?",o:["Next to the church","Near the station","On the beach"],w:["","Am Bahnhof ist der Hafen.","Vom Strand steht das nicht da."]},
{id:"r:r-a1-10:2",q:"When does the writer like the town best?",o:["In winter","In summer","In spring"],w:["","Im Sommer sind viele Touristen da.","Der Frühling kommt nicht vor."]}
]},
{id:"r-a1-11", lv:"A1", rub:"alltag", listen:1, title:"Where were you yesterday?",
text:`Amy: Hi, Dan! Where were you yesterday? You weren't at work.
Dan: No, I was at home. I was ill.
Amy: Oh no! Are you OK now?
Dan: Yes, thanks. It was only a cold. Was the meeting good?
Amy: It was long! It was from ten to one.
Dan: Three hours? Then I'm happy that I was in bed!`,
q:[
{id:"r:r-a1-11:0",q:"Where was Dan yesterday?",o:["At home","At work","In hospital"],w:["","Amy sagt: You weren't at work.","Er war im Bett, zu Hause."]},
{id:"r:r-a1-11:1",q:"How is Dan today?",o:["He is OK again.","He is very ill.","He is tired."],w:["","Krank war er gestern.","Von Müdigkeit sagt er nichts."]},
{id:"r:r-a1-11:2",q:"How long was the meeting?",o:["Three hours","One hour","Ten hours"],w:["","one ist die Uhrzeit am Ende.","ten ist die Uhrzeit am Anfang."]}
]},
{id:"r-a1-12", lv:"A1", rub:"gesundheit", title:"A message to a friend",
text:`Hi Sarah,
I'm sorry, but I can't come to your party tonight. I don't feel well. My head hurts, and I am very tired. I was at the doctor's this morning. She says I need water, soup and a lot of sleep.
Can we meet next week? I have got your birthday present here. It's not a book this year!
Have a great party.
Love, Jo`,
q:[
{id:"r:r-a1-12:0",q:"Why can't Jo come?",o:["Jo is ill at home.","Jo has to work.","Jo is on holiday."],w:["","Von Arbeit steht nichts da.","Von Urlaub steht nichts da."]},
{id:"r:r-a1-12:1",q:"What does Jo need?",o:["A lot of sleep","Medicine","Coffee"],w:["","Medizin steht nicht im Text.","Wasser und Suppe, kein Kaffee."]},
{id:"r:r-a1-12:2",q:"What do we know about the present?",o:["It isn't a book.","It is a book.","Sarah has already got it."],w:["","Jo schreibt: not a book this year.","Jo hat es noch zu Hause."]}
]},
{id:"r-a2-10", lv:"A2", rub:"essen", title:"The cheapest lunch in town",
text:`Last week I tried three places near my office. The Green Bowl has the freshest salads, but it is also the most expensive: I paid eleven pounds for a small bowl. Pepe's is cheaper, and the pizza is bigger than the plate. However, you have to wait for at least twenty minutes.
My favourite is Rosa's van in the car park. There aren't many dishes, only two soups a day, but they are as good as my grandmother's. A big soup with bread costs four pounds. There are only a few chairs, so come early.`,
q:[
{id:"r:r-a2-10:0",q:"What is the problem with Pepe's?",o:["You often wait a long time.","The pizzas are too small.","It costs more than the others."],w:["","Im Gegenteil: bigger than the plate.","Am teuersten ist The Green Bowl."]},
{id:"r:r-a2-10:1",q:"What can you eat at Rosa's?",o:["Soup","Salad","Pizza"],w:["","Salate gibt es im Green Bowl.","Pizza gibt es bei Pepe's."]},
{id:"r:r-a2-10:2",q:"Why should you come to Rosa's early?",o:["There aren't many seats.","The soup gets cold.","She closes at noon."],w:["","Davon steht nichts da.","Eine Uhrzeit steht nicht da."]}
]},
{id:"r-a2-11", lv:"A2", rub:"reisen", listen:1, title:"The lost suitcase",
text:`Woman: You look happy, Jim! How was Rome?
Jim: Great in the end, but the start was terrible. While I was waiting for my suitcase at the airport, somebody took it by mistake.
Woman: Oh no! What did you do?
Jim: I bought a T-shirt and a toothbrush. The next morning, a man phoned me. He had my suitcase, and I had his!
Woman: So you met him?
Jim: Yes, we had dinner together. He showed me the best places in the city.`,
q:[
{id:"r:r-a2-11:0",q:"What happened at the airport?",o:["A man took Jim's suitcase.","Jim forgot his suitcase.","Jim's plane was late."],w:["","Jim hat gewartet, als jemand den Koffer nahm.","Vom Flug sagt er nichts."]},
{id:"r:r-a2-11:1",q:"What did Jim buy?",o:["Clothes and a toothbrush","A new suitcase","A guidebook"],w:["","Den alten bekam er zurück.","Der Mann zeigte ihm die Stadt, ein Buch kommt nicht vor."]},
{id:"r:r-a2-11:2",q:"How did Jim get his suitcase back?",o:["The other man called him.","The police found it.","It was at the hotel."],w:["","Die Polizei kommt nicht vor.","Das Hotel kommt nicht vor."]}
]},
{id:"r-a2-12", lv:"A2", rub:"gesundheit", title:"Dear Dr Kim",
text:`Dear Dr Kim,
I have just started a new job, and I sit in front of a screen for nine hours a day. My eyes hurt, and I have never slept so badly. I drink a lot of coffee because I'm tired. What should I do?
Tom, 34

Dear Tom,
You shouldn't drink coffee after two o'clock. If you drink it later, you don't sleep well. Your eyes need a break, too: every twenty minutes, look out of the window for twenty seconds. And have you ever tried a walk at lunchtime? It costs nothing, and it works better than a third cup of coffee.`,
q:[
{id:"r:r-a2-12:0",q:"What is new in Tom's life?",o:["His job","His flat","His computer"],w:["","Von einer Wohnung steht nichts da.","Der Bildschirm gehört zur neuen Arbeit."]},
{id:"r:r-a2-12:1",q:"What does Dr Kim say about coffee?",o:["Not after two o'clock","Never drink it","Three cups are fine"],w:["","Vor zwei Uhr ist er erlaubt.","Der Spaziergang hilft mehr als die dritte Tasse."]},
{id:"r:r-a2-12:2",q:"What helps Tom's eyes?",o:["Looking out of the window","New glasses","A darker screen"],w:["","Eine Brille empfiehlt Dr Kim nicht.","Vom hellen Bildschirm steht nichts da."]}
]},
{id:"r-a2-13", lv:"A2", rub:"reisen", listen:1, title:"Welcome to the museum",
text:`Good morning and welcome to the Sea Museum. Before we start, here are a few rules. You can take photos, but you mustn't use a flash. Please don't touch the old maps. You don't have to carry your bags, you can leave them here for free. Children have to stay with their parents, because the stairs are steep. The tour takes about an hour. We usually finish in the café, and today the cake is really good. Any questions?`,
q:[
{id:"r:r-a2-13:0",q:"What is not allowed?",o:["Using a flash","Taking photos","Bringing children"],w:["","Fotos sind erlaubt, nur ohne Blitz.","Kinder dürfen mit, aber bei den Eltern bleiben."]},
{id:"r:r-a2-13:1",q:"What can visitors do with their bags?",o:["Leave them for free","Pay for a box","Take them outside"],w:["","Es kostet nichts: for free.","Man lässt sie hier: leave them here."]},
{id:"r:r-a2-13:2",q:"Where does the tour end?",o:["In the café","At the stairs","In front of the maps"],w:["","Die Treppe ist nur steil.","Die Karten sieht man unterwegs."]}
]},
{id:"r-c1-4", lv:"C1", rub:"smalltalk", listen:1, title:"What might have happened",
text:`Interviewer: You spent ten years looking for the missing expedition. What do you think went wrong?
Historian: The obvious answer is the weather, but I've never found that convincing. They can't have been surprised by the storm; it had been building for two days.
Interviewer: So they made a mistake?
Historian: Not necessarily. They may well have seen another ship in trouble and gone to help. There's a line in the captain's last letter which people tend to overlook: "We could hardly pretend we hadn't seen it."
Interviewer: You sound almost proud of them.
Historian: I suppose I am. They should have turned back. I'm glad they didn't.`,
q:[
{id:"r:r-c1-4:0",q:"Why does the historian doubt that the storm was a surprise?",o:["It had been building up for two days beforehand.","The captain mentioned it in his letter.","There were no storms at that time of year."],w:["","Der Brief spricht von etwas, das sie gesehen hatten.","Das Wetter war schlecht, nur eben absehbar."]},
{id:"r:r-c1-4:1",q:"What does the historian think is possible?",o:["The crew tried to rescue someone.","The crew ignored a clear warning.","The crew sailed in the wrong direction."],w:["","Not necessarily: An einen bloßen Fehler glaubt die Person nicht.","Vom Kurs ist keine Rede."]},
{id:"r:r-c1-4:2",q:"What does the captain's line suggest?",o:["They felt they had a moral duty to act.","They wanted to hide what they saw.","They weren't sure what they had seen."],w:["","Im Gegenteil: Wegsehen kam für sie nicht infrage.","Sie hatten es klar gesehen."]},
{id:"r:r-c1-4:3",q:"How does the historian feel about their decision?",o:["It was unwise, yet it deserves admiration.","It was careless and unforgivable.","It was sensible under the circumstances."],w:["","I'm glad they didn't zeigt Bewunderung.","They should have turned back: vernünftig war es nicht."]}
]},
{id:"r-c1-5", lv:"C1", rub:"smalltalk", listen:1, title:"The singer who stopped",
text:`Presenter: At the height of your career, you stopped performing for six years. What prompted that?
Singer: What people assume is that I was exhausted. I wasn't. It was a recording of myself that did it. Never had I sounded so perfect, and never had I been so bored.
Presenter: So you walked away from perfection.
Singer: From the emphasis on it, yes. Not until I sang in a village hall with a broken microphone did I remember what a voice is for.
Presenter: And now you leave the mistakes in.
Singer: Only the honest ones. It's the cracks that people write to me about.`,
q:[
{id:"r:r-c1-5:0",q:"Why did the singer stop performing?",o:["Singing flawlessly no longer moved her at all.","She was worn out after years of touring.","Her voice had been damaged by a recording."],w:["","Das vermuten die Leute: What people assume.","Die Aufnahme war makellos, das war das Problem."]},
{id:"r:r-c1-5:1",q:"What changed her mind?",o:["A simple concert in a village hall","A letter from a disappointed fan","A new microphone that worked better"],w:["","Briefe bekommt sie erst seitdem.","Das Mikrofon war kaputt."]},
{id:"r:r-c1-5:2",q:"What are \"the cracks\"?",o:["Small imperfections in her voice","Arguments with her audience","Gaps between her concerts"],w:["","Um Streit geht es nicht.","Es geht um die Stimme, nicht um Termine."]},
{id:"r:r-c1-5:3",q:"What is her attitude to mistakes now?",o:["She keeps those that are genuine.","She corrects every single one of them.","She makes them on purpose for effect."],w:["","Sie lässt sie drin.","Only the honest ones: nicht die gespielten."]}
]},
{id:"r-c1-6", lv:"C1", rub:"alltag", title:"Words that refuse to travel",
text:`Every language has words that translators dread. The German Feierabend is a case in point. "End of work" is accurate and yet hopelessly inadequate, for it says nothing about the beer, the garden chair or the quiet conviction that nobody has the right to call you now.
It is tempting to conclude that such words prove how differently nations think. Linguists tend to be more cautious. The English are perfectly capable of enjoying an evening off; they simply need a few more words to say so. What a single word does offer is convenience: it draws a line around an experience and thereby makes it easier to notice, to defend and to pass on.
Perhaps that is why we borrow. English took Kindergarten and Schadenfreude not because the ideas were foreign, but because someone else had already done the wrapping.`,
q:[
{id:"r:r-c1-6:0",q:"What is wrong with translating Feierabend as \"end of work\"?",o:["It misses what people associate with the word.","It is factually wrong and causes misunderstandings.","It sounds too informal for most written texts."],w:["","Es ist richtig (accurate), aber es reicht nicht.","Zur Stilebene sagt der Text nichts."]},
{id:"r:r-c1-6:1",q:"What do linguists warn against?",o:["Reading too much into a missing word","Using foreign words in everyday English","Translating words that have no equivalent"],w:["","Entlehnen beschreibt der Text als normal.","Übersetzen kann man, nur mit mehr Wörtern."]},
{id:"r:r-c1-6:2",q:"According to the text, what is the advantage of a single word?",o:["It makes an experience easier to grasp and share.","It proves that a nation has had the experience first.","It saves translators a considerable amount of time."],w:["","Diesen Schluss hält der Text für voreilig.","Um die Zeit der Übersetzer geht es nicht."]},
{id:"r:r-c1-6:3",q:"What does \"someone else had already done the wrapping\" mean?",o:["Another language already had a handy word for the idea.","The idea had been kept secret by another nation.","The word had already been translated into English."],w:["","Die Idee war gerade nicht fremd.","Übernommen wurde das Original, keine Übersetzung."]}
]},
{id:"r-c1-7", lv:"C1", rub:"alltag", listen:1, title:"In the silent room",
text:`Guide: This is the quietest room in the building. Some visitors can't stand it for longer than ten minutes.
Visitor: Because it's boring?
Guide: Quite the opposite. After a while you begin to hear your own heartbeat, and then your joints. It can be rather overwhelming.
Visitor: So what is it used for?
Guide: Officially, for testing hearing aids. Between you and me, half the staff come here to eat their lunch.
Visitor: And you?
Guide: I come when I'm looking for a word. It's remarkable how often it turns up once nobody is talking.`,
q:[
{id:"r:r-c1-7:0",q:"Why do some visitors leave the room so soon?",o:["The sounds of their own body unsettle them.","There is nothing to do, so they get bored.","The air in the room makes them feel ill."],w:["","Quite the opposite, sagt die Führung.","Von schlechter Luft ist keine Rede."]},
{id:"r:r-c1-7:1",q:"What is the official purpose of the room?",o:["Testing hearing aids","Recording voices","Relaxing after work"],w:["","Aufnahmen werden nicht erwähnt.","Pausen sind die inoffizielle Nutzung."]},
{id:"r:r-c1-7:2",q:"What does \"between you and me\" signal here?",o:["Something not everybody should know","Something only two people have seen","Something the visitor should repeat"],w:["","Es geht um Vertraulichkeit, nicht um Augenzeugen.","Im Gegenteil: Es bleibt unter uns."]},
{id:"r:r-c1-7:3",q:"Why does the guide go there?",o:["To find the right word in the quiet","To have lunch with colleagues","To check the technical equipment"],w:["","Das macht das halbe Personal, der Grund hier ist ein anderer.","Von einer Kontrolle ist keine Rede."]}
]},
{id:"r-c1-8", lv:"C1", rub:"business", listen:1, title:"Bad news, well delivered",
text:`Helen: Have you got a moment? It's about the proposal you sent round yesterday.
Marcus: You don't like it.
Helen: I wouldn't go that far. The analysis is excellent. I just wonder whether the timing might be a little ambitious.
Marcus: A little?
Helen: Well, to be candid, it would appear to assume that nobody takes a holiday between now and October.
Marcus: Fair point. What would you suggest?
Helen: You could perhaps present it as a first phase. That way you'd be promising less, and in all likelihood delivering more.`,
q:[
{id:"r:r-c1-8:0",q:"What does Helen really think of the schedule?",o:["It is unrealistic.","It is slightly too slow.","It is excellent."],w:["","ambitious heißt hier: zu wenig Zeit.","Excellent ist nur die Analyse."]},
{id:"r:r-c1-8:1",q:"Which phrase softens her criticism?",o:["\"I just wonder whether ...\"","\"What would you suggest?\"","\"You don't like it.\""],w:["","Das fragt Marcus.","Das sagt Marcus, und es ist direkt."]},
{id:"r:r-c1-8:2",q:"What does she point out about October?",o:["Staff will be away before then.","The budget runs out at that time.","The client expects results earlier."],w:["","Vom Geld ist keine Rede.","Der Kunde kommt nicht vor."]},
{id:"r:r-c1-8:3",q:"What is her advice?",o:["Promise less at the start","Drop the proposal altogether","Ask for more people"],w:["","Sie will es retten, nicht streichen.","Mehr Personal schlägt sie nicht vor."]}
]},
{id:"r-c1-9", lv:"C1", rub:"business", title:"In praise of maybe",
text:`We admire people who know exactly what they think. On talk shows, hesitation is treated as weakness, and a politician who says "It depends" is unlikely to say it twice.
Yet those whose predictions turn out to be right tend to be surprisingly fond of "maybe". A well-known long-term study of expert forecasts came to an uncomfortable conclusion: on average, the more certain the experts sounded, the less reliable they were. The better forecasters changed their minds often, and in small steps.
This is not an argument for sitting on the fence. A doctor who merely lists possibilities is of little use to a patient. It is, however, an argument for being precise about uncertainty. "I'm about seventy per cent sure" may sound less impressive than "Trust me", but it has one decisive advantage: it can be checked.`,
q:[
{id:"r:r-c1-9:0",q:"What does the text criticise about talk shows?",o:["They reward certainty over careful thought.","They invite too many politicians and experts.","They spread predictions that nobody checks."],w:["","Die Zahl der Gäste ist kein Thema.","Um Zögern als Schwäche geht es, nicht um Prüfungen."]},
{id:"r:r-c1-9:1",q:"What did the study find?",o:["The more confident experts were less accurate.","Experts were no better than politicians.","Experts improved when they felt certain."],w:["","Ein Vergleich mit der Politik kommt nicht vor.","Es war umgekehrt."]},
{id:"r:r-c1-9:2",q:"What does the example of the doctor show?",o:["Being vague all the time is no solution either.","Doctors should admit when they are wrong.","Patients prefer to hear several opinions."],w:["","Um Fehler geht es in dem Beispiel nicht.","Mehrere Möglichkeiten allein helfen laut Text wenig."]},
{id:"r:r-c1-9:3",q:"Why is \"about seventy per cent sure\" better than \"Trust me\"?",o:["You can check later whether it was justified.","It sounds more impressive to listeners.","It protects the speaker from criticism."],w:["","Im Gegenteil: less impressive.","Überprüfbar heißt gerade: angreifbar."]}
]},
{id:"r-c1-10", lv:"C1", rub:"alltag", title:"The keeper's logbook",
text:`Having spent thirty-one years on the same rock, Arthur Pell left behind forty-four notebooks and hardly a word about himself. The entries are, for the most part, what one would expect: wind, visibility, the price of oil. Now and then, however, something slips through. "Fog. Nobody came. Lit the lamp regardless."
When the lighthouse was automated, his daughter offered the notebooks to a museum, which politely declined. They lay in a garage for a decade until a climate researcher heard about them. What to Pell had been routine turned out to be one of the most complete weather records on that stretch of coast.
His daughter likes the irony. "He always said nobody would ever read them," she told me. "Then again, he numbered every page."`,
q:[
{id:"r:r-c1-10:0",q:"What do the notebooks mostly contain?",o:["Matter-of-fact observations","Thoughts about his loneliness","Letters to his daughter"],w:["","Über sich selbst schrieb er kaum etwas.","Es sind Einträge, keine Briefe."]},
{id:"r:r-c1-10:1",q:"What made them valuable in the end?",o:["They document the weather without gaps.","They describe how lighthouses were automated.","They were written by a famous person."],w:["","Die Automatisierung beendete sie.","Berühmt war er nicht."]},
{id:"r:r-c1-10:2",q:"What does \"Lit the lamp regardless\" tell us about Pell?",o:["He did his duty even if it seemed pointless.","He ignored the rules when nobody was looking.","He was afraid of being alone in the dark."],w:["","Er hielt sich gerade daran.","Von Angst steht nichts da."]},
{id:"r:r-c1-10:3",q:"What does his daughter hint at in the last sentence?",o:["He secretly hoped someone would read them.","He was worried about losing pages.","He had planned to sell the notebooks."],w:["","Es geht um den Widerspruch zu dem, was er immer sagte.","Vom Verkaufen ist keine Rede."]}
]},
{id:"r-c1-11", lv:"C1", rub:"smalltalk", listen:1, title:"Fifty years next door",
text:`Granddaughter: Grandpa, is it true that you and Mr Ellis didn't speak for eleven years?
Grandfather: Twelve, strictly speaking. Over a hedge, of all things.
Granddaughter: Who gave in first?
Grandfather: Neither of us. His roof blew off in the storm of '87. I turned up with a ladder, he put the kettle on, and that was that.
Granddaughter: You never talked about it?
Grandfather: What would have been the point? We'd both rehearsed our speeches for twelve years. By then, we couldn't remember who was supposed to be right.`,
q:[
{id:"r:r-c1-11:0",q:"What was the argument about?",o:["A hedge","A roof","A ladder"],w:["","Das Dach brachte sie wieder zusammen.","Mit der Leiter kam er zu Hilfe."]},
{id:"r:r-c1-11:1",q:"How did it end?",o:["One helped the other in an emergency.","One of them finally apologised.","The granddaughter brought them together."],w:["","Neither of us: Nachgegeben hat keiner.","Sie fragt nur danach."]},
{id:"r:r-c1-11:2",q:"What does \"that was that\" mean?",o:["The matter was settled.","The tea was ready.","The roof was repaired."],w:["","Der Tee war nur die Geste.","Um das Dach geht es hier nicht mehr."]},
{id:"r:r-c1-11:3",q:"What is the grandfather's tone?",o:["Amused at his younger self","Still bitter about the quarrel","Ashamed of what he said"],w:["","Er erzählt es mit Humor.","Gesagt haben sie ja gerade nichts."]}
]},
{id:"r-c1-12", lv:"C1", rub:"smalltalk", listen:1, title:"The last speaker",
text:`Reporter: There are said to be fewer than ten people left who speak the language you grew up with. How does that feel?
Woman: Like living in a house where one room after another is being locked. There are jokes I can't tell any more because nobody would laugh.
Reporter: You've been recording your stories for the university.
Woman: Yes, although a recording isn't a conversation. What cheers me up is my neighbour's boy. He comes round for biscuits, or so he claims, and leaves with three new words.
Reporter: Is that enough to save a language?
Woman: Probably not. But it's enough to save an afternoon.`,
q:[
{id:"r:r-c1-12:0",q:"What does the image of the locked rooms express?",o:["Parts of her life can no longer be shared with anyone.","She is no longer able to look after her house.","The university has taken away her recordings."],w:["","Es ist ein Bild, es geht nicht um ein echtes Haus.","Die Aufnahmen macht sie freiwillig."]},
{id:"r:r-c1-12:1",q:"What does she think of the recordings?",o:["Useful, but no substitute for talking","Pointless, because nobody listens to them","The best way to keep a language alive"],w:["","So hart urteilt sie nicht.","Sie sagt: a recording isn't a conversation."]},
{id:"r:r-c1-12:2",q:"What does \"or so he claims\" suggest?",o:["The boy really comes for the language.","The boy steals biscuits from her kitchen.","The boy doesn't understand what she says."],w:["","Die Bemerkung ist liebevoll gemeint.","Er lernt jedes Mal neue Wörter."]},
{id:"r:r-c1-12:3",q:"How does she see the future of the language?",o:["Realistically, but without bitterness","With great confidence and energy","With anger at the younger generation"],w:["","Probably not: Große Hoffnung hat sie nicht.","Über den Jungen freut sie sich."]}
]}
]
});
