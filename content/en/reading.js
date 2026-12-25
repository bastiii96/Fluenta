/* Lesetexte mit Verständnisfragen (Lernpfad 2.0).
   Format: reads: [{ id, lv, rub, title, text, q: [{ q: Frage, o: Optionen (erste richtig), w: Erklärungen }] }] */
Fluenta.pack({
id: "reading-1", title: "Lesetexte A1–C1",
reads: [
{id:"r-a1-1", lv:"A1", rub:"alltag", title:"My new neighbour",
text:`Hi, I'm Lisa. I'm 34 and I live in a small flat in Leeds. I'm a nurse, so I often work at night. My new neighbour is called Ben. He's from Ireland and he's got a dog. The dog's name is Max. Max is very friendly, but he is loud in the morning. That's a problem for me, because I sleep in the morning!`,
q:[
{id:"r:r-a1-1:0",q:"What is Lisa's job?",o:["She works as a nurse.","She is a teacher.","She works with dogs."],w:["","Im Text steht: I'm a nurse.","Der Hund gehört Ben, nicht Lisa."]},
{id:"r:r-a1-1:1",q:"Where is Ben from?",o:["Ireland","Leeds","England"],w:["","Lisa wohnt in Leeds, Ben kommt aus Irland.","Das steht nicht im Text: He's from Ireland."]},
{id:"r:r-a1-1:2",q:"Why is Max a problem for Lisa?",o:["He is loud when she sleeps.","He is not friendly.","He eats her food."],w:["","Im Text: Max is very friendly.","Davon steht nichts im Text."]}
]},
{id:"r-a1-2", lv:"A1", rub:"essen", title:"At the café",
text:`Waiter: Good morning! What can I get you?
Sara: Can I have a cappuccino and a cheese sandwich, please?
Waiter: Sorry, we haven't got any cheese today. We've got ham or egg.
Sara: Egg, please. How much is that?
Waiter: That's eight pounds fifty.
Sara: Can I pay by card?
Waiter: Of course.`,
q:[
{id:"r:r-a1-2:0",q:"What does Sara order in the end?",o:["A cappuccino and an egg sandwich","A cappuccino and a cheese sandwich","A tea and a ham sandwich"],w:["","Käse ist aus. Sie nimmt Egg.","Sie trinkt Cappuccino und nimmt Egg, nicht Ham."]},
{id:"r:r-a1-2:1",q:"How much does she pay?",o:["£8.50","£8.15","£5.80"],w:["","eight pounds fifty = 8,50 £.","Umgedrehte Zahlen."]},
{id:"r:r-a1-2:2",q:"How does she pay?",o:["By card","In cash","She doesn't pay"],w:["","Sie fragt: Can I pay by card? Antwort: Of course.","Sie zahlt mit Karte."]}
]},
{id:"r-a1-3", lv:"A1", rub:"reisen", title:"A weekend in York",
text:`Last weekend Tom and his wife were in York. The train from London was fast: only two hours. Their hotel was near the old city wall. On Saturday they visited the cathedral and ate fish and chips. On Sunday it was cold and rainy, so they were in a museum all morning. Tom says: "York is beautiful, but take an umbrella!"`,
q:[
{id:"r:r-a1-3:0",q:"How long was the train journey?",o:["Two hours","Two days","Twelve hours"],w:["","Im Text: only two hours.","only two hours, nicht twelve."]},
{id:"r:r-a1-3:1",q:"What was the weather like on Sunday?",o:["Cold and rainy","Sunny and warm","Windy but dry"],w:["","Es war kalt und regnerisch.","Davon steht nichts im Text."]},
{id:"r:r-a1-3:2",q:"What is Tom's tip?",o:["Take an umbrella.","Visit in summer.","Don't take the train."],w:["","Das steht nicht im Text.","Der Zug war schnell, kein Problem."]}
]},
{id:"r-a2-1", lv:"A2", rub:"business", title:"An email to a colleague",
text:`Hi Mark,
Thanks for your message. I'm afraid I can't come to the meeting on Thursday because I'm visiting a customer in Bristol. Could we meet on Friday morning instead? I'm free from 9 to 11. I've already sent you the sales figures. Please have a look before we meet.
Best wishes,
Julia`,
q:[
{id:"r:r-a2-1:0",q:"Why can't Julia come on Thursday?",o:["She is visiting a customer.","She is ill.","She is on holiday."],w:["","Davon steht nichts im Text.","Sie besucht einen Kunden in Bristol."]},
{id:"r:r-a2-1:1",q:"When is Julia free on Friday?",o:["From 9 to 11","All day","In the afternoon"],w:["","Nur von 9 bis 11 Uhr.","Sie schreibt Friday morning."]},
{id:"r:r-a2-1:2",q:"What should Mark do before the meeting?",o:["Look at the sales figures","Call the customer","Book a room"],w:["","Davon steht nichts im Text.","Davon steht nichts im Text."]}
]},
{id:"r-a2-2", lv:"A2", rub:"gesundheit", title:"At the doctor's",
text:`Peter has had a sore throat for four days. Yesterday he also had a temperature, so today he went to the doctor. The doctor told him that it isn't serious. He should drink a lot of water, stay in bed for two days and take one tablet three times a day. He mustn't go to the gym this week. Peter isn't happy about that, because he loves sport.`,
q:[
{id:"r:r-a2-2:0",q:"How long has Peter had a sore throat?",o:["For four days","Since yesterday","For two days"],w:["","Seit gestern hat er Fieber, die Halsschmerzen schon vier Tage.","Zwei Tage soll er im Bett bleiben."]},
{id:"r:r-a2-2:1",q:"How often should he take a tablet?",o:["Three times a day","Once a day","Every two days"],w:["","three times a day = dreimal täglich.","Das ist falsch."]},
{id:"r:r-a2-2:2",q:"Why is Peter unhappy?",o:["He can't do sport.","The illness is serious.","He must stay in hospital."],w:["","Der Arzt sagt: it isn't serious.","Er soll im Bett bleiben, nicht im Krankenhaus."]}
]},
{id:"r-a2-3", lv:"A2", rub:"reisen", title:"Hotel review",
text:`We stayed at the Seaview Hotel for a week in July. The location is perfect: the beach is only two minutes away. Our room was clean and bigger than we expected, but the Wi-Fi didn't work very well. The breakfast was excellent, with lots of fresh fruit. The staff were friendly and helpful. The only problem was the noise from the bar until midnight. Would I go back? Yes, but I'd ask for a quieter room.`,
q:[
{id:"r:r-a2-3:0",q:"What did the writer like about the room?",o:["It was clean and big.","It had a sea view.","It was quiet."],w:["","Von einem Meerblick im Zimmer steht nichts im Text.","Gerade laut war es wegen der Bar."]},
{id:"r:r-a2-3:1",q:"What was not so good?",o:["The Wi-Fi and the noise","The breakfast and the staff","The location"],w:["","Frühstück und Personal werden gelobt.","Die Lage ist perfekt."]},
{id:"r:r-a2-3:2",q:"What will the writer do next time?",o:["Ask for a quieter room","Choose another hotel","Stay for two weeks"],w:["","Er würde wiederkommen (Yes).","Davon steht nichts im Text."]}
]},
{id:"r-b1-1", lv:"B1", rub:"alltag", title:"Working from home",
text:`Since the pandemic, many people have been working from home at least two days a week. A recent survey of 2,000 office workers found that most of them would not like to go back to the office full-time. They said they saved time and money because they didn't have to commute. However, almost half also said they felt lonely, and a third admitted that they found it difficult to stop working in the evening. Experts recommend having a fixed workspace and clear working hours.`,
q:[
{id:"r:r-b1-1:0",q:"What do most workers in the survey want?",o:["Not to return to the office every day","To work from home every day","To return to the office full-time"],w:["","Sie wollen nicht Vollzeit zurück, das heißt nicht automatisch jeden Tag Homeoffice.","Das Gegenteil steht im Text."]},
{id:"r:r-b1-1:1",q:"Which problem is mentioned?",o:["Feeling lonely","Having a slow internet connection","Earning less money"],w:["","Davon steht nichts im Text.","Im Gegenteil: Sie sparen Geld."]},
{id:"r:r-b1-1:2",q:"What does \"commute\" mean here?",o:["travel to work and back","work longer hours","talk to colleagues"],w:["","Nicht gemeint.","Nicht gemeint."]},
{id:"r:r-b1-1:3",q:"What do experts advise?",o:["A fixed place to work and clear hours","Going to the office more often","Finishing the most important work at night"],w:["","Davon steht nichts im Text.","Das ist gerade ein Problem."]}
]},
{id:"r-b1-2", lv:"B1", rub:"reisen", title:"A delayed flight",
text:`Dear Customer Service,
I am writing to complain about flight BA 214 from Munich to London on 14 March. The flight was delayed by five hours and nobody told us why. We were only given a voucher for a sandwich. Because of the delay, I missed an important meeting. According to EU rules, passengers are entitled to compensation if a flight arrives more than three hours late. I would therefore like to request compensation of 250 euros.
Yours faithfully,
Daniel Weber`,
q:[
{id:"r:r-b1-2:0",q:"Why is Daniel writing?",o:["To complain and ask for money","To book a new flight","To thank the airline for its help"],w:["","Er bucht nichts.","Er beschwert sich."]},
{id:"r:r-b1-2:1",q:"What did the passengers get during the delay?",o:["A voucher for a sandwich","A free night in a hotel","A free flight"],w:["","Davon steht nichts im Text.","Davon steht nichts im Text."]},
{id:"r:r-b1-2:2",q:"\"Entitled to\" means ...",o:["have the right to","have to pay for","are interested in"],w:["","Gegenteil.","Nicht gemeint."]},
{id:"r:r-b1-2:3",q:"When do passengers get compensation according to the email?",o:["If they arrive more than three hours late","Only if the flight is cancelled completely","If they miss a meeting"],w:["","Der Text nennt die Drei-Stunden-Regel, nicht nur Ausfälle.","Das ist Daniels persönliches Problem, keine Regel."]}
]},
{id:"r-b1-3", lv:"B1", rub:"technik", title:"Instructions: resetting the router",
text:`If your internet connection stops working, try the following steps before you call us. First, check that all cables are connected properly. Then switch the router off, wait for at least 30 seconds and switch it on again. It may take up to five minutes until all the lights are green. If the red light is still on, press the reset button on the back for ten seconds. Please note: this will delete all your personal settings, including your Wi-Fi password.`,
q:[
{id:"r:r-b1-3:0",q:"What should you do first?",o:["Check the cables","Press the reset button","Call the hotline"],w:["","Das ist der letzte Schritt.","Erst wenn nichts hilft: before you call us."]},
{id:"r:r-b1-3:1",q:"How long should you wait before switching it on again?",o:["At least 30 seconds","Ten seconds","Five minutes"],w:["","Zehn Sekunden gilt für den Reset-Knopf.","Fünf Minuten dauert es, bis die Lampen grün sind."]},
{id:"r:r-b1-3:2",q:"What is the risk of the reset?",o:["You lose your personal settings.","The router might stop working.","The cables stop working."],w:["","Davon steht nichts im Text.","Davon steht nichts im Text."]}
]},
{id:"r-b2-1", lv:"B2", rub:"business", title:"The four-day week",
text:`A number of British companies recently took part in a six-month trial of a four-day working week without any reduction in pay. Most of the participating firms reported that productivity remained stable, while staff sickness fell noticeably. Critics, however, argue that the results cannot simply be applied to every industry. In hospitals or factories that run around the clock, for instance, fewer working days would inevitably mean hiring additional staff. Supporters reply that the trial was never intended as a one-size-fits-all solution, but as evidence that the traditional five-day model is worth questioning.`,
q:[
{id:"r:r-b2-1:0",q:"What happened to productivity in most companies?",o:["It stayed roughly the same.","It increased dramatically.","It fell slightly."],w:["","remained stable heißt gleich geblieben, nicht stark gestiegen.","Das steht nicht im Text."]},
{id:"r:r-b2-1:1",q:"What is the critics' main point?",o:["The model does not suit every type of business.","The employees earned less money than before.","Sickness increased."],w:["","Das Gehalt blieb gleich: without any reduction in pay.","Krankheitstage sanken."]},
{id:"r:r-b2-1:2",q:"\"Around the clock\" means ...",o:["24 hours a day","only during the day","very punctually"],w:["","Gegenteil.","Nicht gemeint."]},
{id:"r:r-b2-1:3",q:"How do supporters see the trial?",o:["As a reason to rethink the five-day week","As a model every company must copy","As a failure that nobody should repeat"],w:["","Genau das sagen sie nicht: never intended as a one-size-fits-all solution.","Sie verteidigen den Versuch."]}
]},
{id:"r-b2-2", lv:"B2", rub:"smalltalk", title:"Opinion: Do we still need cash?",
text:`Hardly a day goes by without someone predicting the end of cash. Card and phone payments are undeniably convenient, and in some Scandinavian countries cash already accounts for only a tiny share of transactions. Yet abolishing cash altogether would be a mistake. Older people and those without a bank account would find it harder to take part in everyday life. Moreover, cash protects privacy, since no record is kept of what you buy. And when the power goes out or a payment system fails, a few notes in your pocket suddenly become very valuable indeed.`,
q:[
{id:"r:r-b2-2:0",q:"What is the author's opinion?",o:["Cash should not be abolished completely.","Cash is no longer useful.","Card payments should be banned in small shops."],w:["","Der Autor argumentiert für Bargeld.","Davon ist keine Rede."]},
{id:"r:r-b2-2:1",q:"Which argument for cash is NOT mentioned?",o:["It is cheaper for shops.","It protects privacy.","It works during power cuts."],w:["","Wird genannt: protects privacy.","Wird genannt: when the power goes out."]},
{id:"r:r-b2-2:2",q:"\"Undeniably\" is closest in meaning to ...",o:["clearly","surprisingly","hardly"],w:["","Nicht gemeint.","Gegenteil."]}
]},
{id:"r-b2-3", lv:"B2", rub:"technik", title:"Incident report",
text:`On 3 June at approximately 14:20, a conveyor belt in warehouse B stopped suddenly and a cable caught fire. A member of staff immediately pressed the emergency stop and nobody was injured. Initial inspection suggests that the cable had been fitted incorrectly during the last service, which caused it to rub against a sharp edge. As a precaution, all machines serviced in the same week will be checked by Friday. In addition, the service checklist is being revised to include a mandatory visual check of all cables.`,
q:[
{id:"r:r-b2-3:0",q:"What was the probable cause of the incident?",o:["A cable had been installed wrongly.","A member of staff made a mistake.","The belt was overloaded."],w:["","Der Bediener hat richtig reagiert.","Davon steht nichts im Text."]},
{id:"r:r-b2-3:1",q:"What will happen by Friday?",o:["Other machines from the same service week will be checked.","All cables will be replaced.","The staff will be trained to repair the machines."],w:["","Nur geprüft, nicht ersetzt.","Davon steht nichts im Text."]},
{id:"r:r-b2-3:2",q:"\"Mandatory\" means ...",o:["required","optional","quick"],w:["","Gegenteil.","Nicht gemeint."]}
]},
{id:"r-c1-1", lv:"C1", rub:"business", title:"Remote leadership",
text:`It is tempting to assume that managing a remote team simply means doing the same things over video calls. In practice, the shift exposes weaknesses that physical proximity used to conceal. Managers who relied on informal corridor conversations to sense morale suddenly find themselves in the dark, while employees who were never particularly visible may, paradoxically, flourish when judged on output rather than presence. The most effective leaders, research suggests, are those who make expectations explicit, document decisions meticulously and deliberately create space for unstructured exchange, rather than leaving it to chance.`,
q:[
{id:"r:r-c1-1:0",q:"According to the text, what does remote work reveal?",o:["Problems that were previously hidden by working together in person","That video calls are far less efficient than meetings in person","That employees work less"],w:["","Davon steht nichts im Text.","Das wird nicht behauptet."]},
{id:"r:r-c1-1:1",q:"Why is the situation of less visible employees described as paradoxical?",o:["They may perform better when presence no longer counts.","They are more often criticised.","They would much rather work in the office every day."],w:["","Das Gegenteil wird beschrieben: they may flourish.","Davon steht nichts im Text."]},
{id:"r:r-c1-1:2",q:"What do effective leaders do?",o:["Plan time for informal conversation on purpose","Avoid writing down decisions wherever possible","Rely on corridor conversations"],w:["","Im Gegenteil: document decisions meticulously.","Das funktioniert remote gerade nicht mehr."]},
{id:"r:r-c1-1:3",q:"\"Meticulously\" means ...",o:["very carefully and precisely","quickly and rather roughly","occasionally"],w:["","Gegenteil.","Nicht gemeint."]}
]},
{id:"r-c1-2", lv:"C1", rub:"smalltalk", title:"The myth of multitasking",
text:`Few claims are repeated as confidently, or with as little evidence, as the notion that some people are natural multitaskers. What we call multitasking is, for the most part, rapid switching between tasks, and every switch carries a cost in time and accuracy. Studies have consistently found that those who rate themselves as excellent multitaskers tend to perform worse on tests of attention than those who do not. This is not to say that nobody can walk and talk at the same time; routine activities that require little conscious thought can be combined with surprising ease. The problem arises when two demanding tasks compete for the same limited resources.`,
q:[
{id:"r:r-c1-2:0",q:"What is the main claim of the text?",o:["True multitasking of demanding tasks is largely a myth.","Some people are simply born with a talent for multitasking.","Walking and talking is difficult."],w:["","Genau das wird bezweifelt.","Das gelingt laut Text mit Leichtigkeit."]},
{id:"r:r-c1-2:1",q:"What did studies find about self-rated multitaskers?",o:["They often perform worse on attention tests.","They are usually more accurate than others.","They switch tasks less often."],w:["","Gegenteil.","Davon steht nichts im Text."]},
{id:"r:r-c1-2:2",q:"When does multitasking become a problem?",o:["When two difficult tasks need the same mental resources","When one of the two tasks has become pure routine","When people are tired"],w:["","Routineaufgaben lassen sich gut kombinieren.","Davon steht nichts im Text."]}
]},
{id:"r-c1-3", lv:"C1", rub:"alltag", title:"Letter to the council",
text:`Dear Councillor Hughes,
I am writing on behalf of residents of Elm Street to express our concern regarding the proposed closure of the local library. While we appreciate the financial pressures the council faces, we would argue that the library serves a purpose that extends far beyond lending books. For many elderly residents it is the only place where they have regular social contact, and for families without reliable internet access it provides an indispensable link to online services. Should the closure go ahead, we fear these groups would be disproportionately affected. We would therefore urge the council to explore alternatives, such as shared use of the building with other community services.
Yours sincerely,
Anna Patel`,
q:[
{id:"r:r-c1-3:0",q:"What is the purpose of the letter?",o:["To ask the council to reconsider the closure","To complain about the fines for late books","To thank the council for its support"],w:["","Davon steht nichts im Text.","Es ist eine Bitte um Alternativen, kein Dank."]},
{id:"r:r-c1-3:1",q:"How does the writer acknowledge the council's position?",o:["She recognises its financial difficulties.","She agrees the library is unnecessary.","She offers to pay for the library."],w:["","Im Gegenteil.","Davon steht nichts im Text."]},
{id:"r:r-c1-3:2",q:"\"Disproportionately affected\" means ...",o:["affected more strongly than others","not affected at all","affected in a surprisingly positive way"],w:["","Gegenteil.","Nicht gemeint."]},
{id:"r:r-c1-3:3",q:"What alternative does she suggest?",o:["Sharing the building with other services","Moving the library online","Charging every visitor a small entry fee"],w:["","Davon steht nichts im Text.","Davon steht nichts im Text."]}
]}
]
});
