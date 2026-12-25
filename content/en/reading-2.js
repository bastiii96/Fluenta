/* Lese- und Hörtexte A1/A2 (2.8.0). listen: 1 = Hörtext: Der Text ist beim ersten Hören verborgen. Format: docs/06 */
Fluenta.pack({
id: "reading-2", title: "Lese- und Hörtexte A1 und A2",
reads: [
{id:"r-a1-4", lv:"A1", rub:"alltag", listen:1, title:"A phone call",
text:`Ella: Hi Sam, it's Ella. Are you at home?
Sam: No, I'm at the supermarket. Why?
Ella: We need milk and six eggs. I want to make a cake.
Sam: OK. Do we need butter?
Ella: No, we've got butter. But we need chocolate!
Sam: Milk, eggs and chocolate. See you at five!`,
q:[
{id:"r:r-a1-4:0",q:"Where is Sam?",o:["At the supermarket","At home","At work"],w:["","Sam sagt: No, I'm at the supermarket.","Von der Arbeit sagt er nichts."]},
{id:"r:r-a1-4:1",q:"What does Ella want to make?",o:["A chocolate cake","Breakfast","A salad"],w:["","Sie sagt: I want to make a cake.","Von Salat sagt sie nichts."]},
{id:"r:r-a1-4:2",q:"What have they already got?",o:["Butter","Milk","Chocolate"],w:["","Milch soll Sam kaufen.","Schokolade brauchen sie noch."]},
{id:"r:r-a1-4:3",q:"When does Sam come home?",o:["At five","At six","At nine"],w:["","Sechs ist die Zahl der Eier.","five und nine klingen ähnlich. Er sagt: See you at five!"]}
]},
{id:"r-a1-5", lv:"A1", rub:"reisen", listen:1, title:"Where is the museum?",
text:`Tourist: Excuse me, where is the museum, please?
Woman: The museum? Go straight on and turn left at the church.
Tourist: Left at the church. Is it far?
Woman: No, it's only five minutes. It's next to the park.
Tourist: Thank you. Is it open today?
Woman: Yes, but it closes at four o'clock.`,
q:[
{id:"r:r-a1-5:0",q:"Where does the tourist turn left?",o:["At the church","At the park","At the bank"],w:["","Der Park liegt neben dem Museum.","Eine Bank kommt nicht vor."]},
{id:"r:r-a1-5:1",q:"How far is it?",o:["Five minutes","Fifteen minutes","Four minutes"],w:["","Sie sagt: only five minutes.","Vier ist die Uhrzeit, zu der das Museum schließt."]},
{id:"r:r-a1-5:2",q:"When does the museum close?",o:["At four o'clock","At five o'clock","It is closed today."],w:["","Fünf sind die Minuten zu Fuß.","Es ist heute offen: Yes, but it closes at four."]}
]},
{id:"r-a1-6", lv:"A1", rub:"essen", title:"Shopping on Saturday",
text:`Every Saturday, Maria goes to the market with her son Leo. Leo is six and he loves fruit. They buy apples, bananas and a lot of strawberries. The vegetables at the market are good and cheap, but the cheese is expensive. After shopping they go to a small café. Maria has a coffee and Leo has an ice cream. Then they take the bus home, because the bags are very heavy.`,
q:[
{id:"r:r-a1-6:0",q:"Who is Leo?",o:["Maria's son","Maria's brother","A man at the market"],w:["","Im Text: her son Leo.","Leo ist sechs und geht mit Maria einkaufen."]},
{id:"r:r-a1-6:1",q:"What is expensive at the market?",o:["The cheese","The vegetables","The apples"],w:["","Im Text: good and cheap.","Über den Preis der Äpfel steht nichts da."]},
{id:"r:r-a1-6:2",q:"Why do they take the bus?",o:["The bags are heavy.","It is raining.","The café is far."],w:["","Vom Wetter steht nichts im Text.","Im Text: because the bags are very heavy."]}
]},
{id:"r-a1-7", lv:"A1", rub:"gesundheit", listen:1, title:"Not at work today",
text:`Paul: Good morning, this is Paul. I'm sorry, but I can't come to work today.
Kate: Oh no! What's wrong, Paul?
Paul: I have a headache and I'm very tired. I was awake all night.
Kate: Stay in bed and drink a lot of tea. Do you need a doctor?
Paul: No, thanks. I think I can come tomorrow.
Kate: Don't worry about work. Call me tomorrow morning.`,
q:[
{id:"r:r-a1-7:0",q:"What is Paul's problem?",o:["He has a headache.","He has a bad tooth.","He is late."],w:["","Er sagt headache (Kopfschmerzen), nicht tooth.","Er kommt heute gar nicht."]},
{id:"r:r-a1-7:1",q:"What does Kate say?",o:["Stay in bed today.","Come to work.","Go to the hospital."],w:["","Im Gegenteil: Stay in bed.","Sie fragt nur, ob er einen Arzt braucht."]},
{id:"r:r-a1-7:2",q:"What does Paul do tomorrow morning?",o:["He phones Kate again.","He goes to the doctor.","He sends an email."],w:["","Er sagt: No, thanks.","Kate sagt: Call me tomorrow morning."]}
]},
{id:"r-a2-4", lv:"A2", rub:"reisen", listen:1, title:"The birds on Gull Rock",
text:`Greta: Shh! Can you see them? They're sitting on the big rock.
Tom: Yes! What are they doing?
Greta: The mother is feeding the small ones. The father is flying over the sea and looking for fish.
Tom: How many young birds are there?
Greta: Usually there are two, but this year there are three. That's very unusual.
Tom: Can I take a photo?
Greta: Yes, but please don't go closer. They are getting nervous.`,
q:[
{id:"r:r-a2-4:0",q:"What is the father doing?",o:["He is looking for fish in the sea.","He is feeding the young birds.","He is sleeping on the rock."],w:["","Das macht die Mutter.","Er fliegt über dem Meer."]},
{id:"r:r-a2-4:1",q:"How many young birds are there this year?",o:["Three","Two","Four"],w:["","Zwei sind es normalerweise: Usually there are two.","Vier kommt nicht vor."]},
{id:"r:r-a2-4:2",q:"What does Greta ask Tom to do?",o:["To stay where he is","To put his camera away","To feed the birds"],w:["","Ein Foto darf er machen.","Vom Füttern durch Tom sagt sie nichts."]}
]},
{id:"r-a2-5", lv:"A2", rub:"essen", listen:1, title:"Two restaurants",
text:`Lucy: Where shall we eat tonight? The Italian place or the new fish restaurant?
Mark: The fish restaurant is nicer, but it's also more expensive.
Lucy: How much more expensive?
Mark: A main course costs about twenty pounds. At the Italian place it's twelve.
Lucy: Hmm. And the food?
Mark: The pizza there is the best in town. But it's always full on Fridays.
Lucy: Then let's book a table now. I'm too hungry to wait.
Mark: Good idea. Pizza it is!`,
q:[
{id:"r:r-a2-5:0",q:"What does Mark say about the fish restaurant?",o:["It is nicer but more expensive.","It is cheaper.","It is always full."],w:["","Es ist teurer: zwanzig statt zwölf Pfund.","Voll ist am Freitag der Italiener."]},
{id:"r:r-a2-5:1",q:"How much is a main course at the Italian restaurant?",o:["Twelve pounds","Twenty pounds","Two pounds"],w:["","Zwanzig kostet es im Fischrestaurant.","Er sagt twelve, nicht two."]},
{id:"r:r-a2-5:2",q:"Why do they book a table?",o:["The restaurant is often full.","It is Lucy's birthday.","It is cheaper to book."],w:["","Ein Geburtstag kommt nicht vor.","Vom Preis fürs Reservieren sagt niemand etwas."]},
{id:"r:r-a2-5:3",q:"Where do they eat in the end?",o:["At the Italian place","At the fish restaurant","At home"],w:["","Mark sagt am Ende: Pizza it is!","Sie reservieren einen Tisch."]}
]},
{id:"r-a2-6", lv:"A2", rub:"alltag", title:"The night of the storm",
text:`Last October I was staying in a small house by the sea. One evening I was reading by the fire when suddenly all the lights went out. The wind was blowing and the rain was hitting the windows. Then I heard a knock at the door. I was a little afraid, but I opened it. An old man was standing there with a lamp in his hand. "I live next door," he said. "I saw that your windows were dark. Here, I brought you some candles." We made tea on the fire and he told me stories about the village until midnight. The next morning I wanted to thank him, but there was no house next door.`,
q:[
{id:"r:r-a2-6:0",q:"What was the writer doing when the lights went out?",o:["Reading","Making tea","Sleeping"],w:["","Tee gab es erst später mit dem Mann.","Im Text: I was reading by the fire."]},
{id:"r:r-a2-6:1",q:"What did the old man bring?",o:["Candles","Tea","A book"],w:["","Den Tee haben sie zusammen gemacht.","Vom Buch steht beim Mann nichts."]},
{id:"r:r-a2-6:2",q:"What was strange the next morning?",o:["There was no house next door.","The candles were gone.","The storm was still strong."],w:["","Von den Kerzen steht nichts mehr da.","Vom Sturm am Morgen steht nichts im Text."]}
]},
{id:"r-a2-7", lv:"A2", rub:"reisen", listen:1, title:"Weather for the weekend",
text:`Good evening. Here is the weather for the weekend. Tonight it's going to be cold and foggy near the coast, so please drive carefully. Saturday will start with some rain in the west, but in the afternoon the sun will come out. It will be about fifteen degrees. Sunday is going to be the best day of the week: sunny and warm, with twenty degrees in the south. But enjoy it while you can. On Monday a storm will arrive from the north.`,
q:[
{id:"r:r-a2-7:0",q:"Why should people drive carefully tonight?",o:["Because of the fog","Because of the storm","Because of the snow"],w:["","Der Sturm kommt erst am Montag.","Von Schnee ist keine Rede."]},
{id:"r:r-a2-7:1",q:"What will the weather be like on Saturday afternoon?",o:["Sunny","Rainy","Foggy"],w:["","Regen gibt es nur am Anfang des Tages.","Nebel ist heute Abend."]},
{id:"r:r-a2-7:2",q:"When is the best day for a trip?",o:["Sunday","Saturday","Monday"],w:["","Am Samstag regnet es erst.","Am Montag kommt ein Sturm."]}
]},
{id:"r-a2-8", lv:"A2", rub:"gesundheit", listen:1, title:"A visit to the beekeeper",
text:`Hazel: Have you ever held a bee, Ben?
Ben: No, never! I'm afraid of them.
Hazel: You shouldn't be. If you stay calm, they stay calm too.
Ben: Have they ever hurt you?
Hazel: Of course. Many times. But look, I've just taken this honey out. Try some.
Ben: Wow, that's delicious! What should I do if a bee lands on me?
Hazel: Nothing. Don't move and breathe slowly. She will leave when she is ready.`,
q:[
{id:"r:r-a2-8:0",q:"Why has Ben never held a bee?",o:["He is afraid of these animals.","He is allergic to them.","He doesn't like honey."],w:["","Von einer Allergie sagt er nichts.","Den Honig findet er köstlich."]},
{id:"r:r-a2-8:1",q:"What has Hazel just done?",o:["She has taken honey out.","She has bought some honey.","She has fed the bees."],w:["","Sie kauft ihn nicht, sie ist Imkerin.","Vom Füttern sagt sie nichts."]},
{id:"r:r-a2-8:2",q:"What should Ben do if a bee lands on him?",o:["Stay still","Run away","Shout for help"],w:["","Im Gegenteil: Don't move.","Er soll ruhig bleiben und langsam atmen."]}
]},
{id:"r-a2-9", lv:"A2", rub:"alltag", title:"House rules",
text:`Welcome to Lantern House! Please read these rules carefully.
You can use the kitchen from 7 a.m. to 10 p.m., but you have to wash your own dishes. You mustn't smoke in the house. If you want to smoke, please go into the garden. You don't have to lock your room, but you must lock the front door when you come home after 11 p.m. Guests are allowed, but they can't stay overnight. We collect the rubbish every Tuesday and Friday. If something is broken, don't try to repair it. Just tell Mrs Shaw in room 2. She usually knows what to do.`,
q:[
{id:"r:r-a2-9:0",q:"What do people have to do after cooking?",o:["Wash their dishes","Lock the kitchen","Tell Mrs Shaw"],w:["","Abschließen muss man nur die Haustür nach 23 Uhr.","Mrs Shaw hilft, wenn etwas kaputt ist."]},
{id:"r:r-a2-9:1",q:"What is not necessary?",o:["Locking your room","Locking the front door at night","Washing your dishes"],w:["","Das ist Pflicht: you must lock the front door.","Das ist Pflicht: you have to wash your own dishes."]},
{id:"r:r-a2-9:2",q:"What about guests?",o:["They can visit, but not stay the night.","They aren't allowed.","They have to pay."],w:["","Im Text: Guests are allowed.","Von Geld steht nichts im Text."]},
{id:"r:r-a2-9:3",q:"The shower is broken. What should you do?",o:["Tell Mrs Shaw","Repair it yourself","Wait until Tuesday"],w:["","Im Text: don't try to repair it.","Am Dienstag wird der Müll abgeholt."]}
]}
]});
