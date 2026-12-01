/* Grammatik C1 */
Fluenta.pack({
id: "grammar-c1", title: "Grammatik C1",
topics: [
{id:"c1-modperf", lv:"C1", title:"should have, must have, might have",
tip:"Modalverb + have + 3. Form = Aussage über die Vergangenheit.",
rule:`should have + 3. Form: Kritik, Bedauern (hätte sollen)
+ We should have booked earlier.
must have + 3. Form: sichere Vermutung (muss ... haben)
+ He must have forgotten our appointment.
might/may/could have + 3. Form: Möglichkeit
+ The letter might have got lost.
can't have + 3. Form: ausgeschlossen
+ She can't have seen it, she was on holiday.
- He must forgot. - We should booked.
! Nach dem Modalverb immer have, nie has: She should have called.`,
items:[
{id:"c1-modperf:0",m:"They're late. They ___ stuck in traffic.",o:["must have got","must got","must have get","must to get"],w:["","Nach must fehlt have. Vermutung über Vergangenes: must have + 3. Form.","Nach have die 3. Form: got, nicht get.","Nach must kein to."],de:"Sie sind spät dran. Sie stecken bestimmt im Stau."},
{id:"c1-modperf:1",m:"We ___ the tickets earlier. Now they're sold out.",o:["should have bought","should bought","must have bought","should buy"],w:["","Nach should fehlt have.","must have wäre eine Vermutung. Gemeint ist Bedauern: should have.","Der Bezug zur Vergangenheit fehlt."],de:"Wir hätten die Karten früher kaufen sollen."},
{id:"c1-modperf:2",m:"She ___ my message. She was on a plane all day.",o:["can't have read","mustn't have read","shouldn't read","can't read"],w:["","mustn't have wird für ausgeschlossen nicht benutzt.","should passt nicht.","Der Bezug zur Vergangenheit fehlt."],de:"Sie kann meine Nachricht nicht gelesen haben. Sie saß den ganzen Tag im Flugzeug."},
{id:"c1-modperf:3",m:"I'm not sure. The parcel ___ to the wrong address.",o:["might have been sent","might be send","might sent","must be sent"],w:["","Grammatisch falsch: Es fehlt have been und die 3. Form.","Es fehlt have been.","must drückt Sicherheit aus, du bist aber nicht sicher."],de:"Ich bin nicht sicher. Das Paket ist vielleicht an die falsche Adresse geschickt worden."},
{id:"c1-modperf:4",g:"You ___ (sollen, Kritik) told me earlier!",a:["should have","should've","ought to have"],tr:[["should told|should have tell","should have + 3. Form: should have told."]]},
{id:"c1-modperf:5",s:"They must have misunderstood the instructions",de:"Sie müssen die Anleitung falsch verstanden haben."},
{id:"c1-modperf:6",e:"He should has called us yesterday.",x:2,f:"have",why:"Nach einem Modalverb immer have, nie has: should have called."},
{id:"c1-modperf:7",t:"Du hättest mich anrufen sollen.",a:["You should have called me","You should've called me","You ought to have called me","You should have rung me","You should have phoned me"],tr:[["should called","Nach should fehlt have: should have called."],["would have to call","hätte sollen = should have."]]}
]},

{id:"c1-wish", lv:"C1", title:"wish, if only, gemischte Konditionale",
tip:"wish + Past = jetzt anders wünschen. wish + had + 3. Form = Vergangenheit bereuen.",
rule:`wish / if only + Past Simple: Wunsch über die Gegenwart.
+ I wish I had more time. (habe ich aber nicht)
wish / if only + Past Perfect: Bedauern über die Vergangenheit.
+ I wish I had learned English earlier.
wish + would: Ärger über das Verhalten anderer.
+ I wish they would stop talking.
Gemischter Konditional: Vergangenheit → Folge jetzt.
+ If I had taken the job, I would live in London now.
Gegenwart → Folge Vergangenheit:
+ If I were more patient, I wouldn't have said that.`,
items:[
{id:"c1-wish:0",m:"I wish I ___ more time for my hobbies.",o:["had","have","would have","will have"],w:["","Wunsch über die Gegenwart: Past, also had.","Bei sich selbst kein would nach wish.","will passt nicht nach wish."],de:"Ich wünschte, ich hätte mehr Zeit für meine Hobbys."},
{id:"c1-wish:1",m:"I wish I ___ that. It was a mistake.",o:["hadn't said","didn't say","wouldn't say","haven't said"],w:["","Bedauern über die Vergangenheit: hadn't said.","would passt nicht bei eigenen vergangenen Handlungen.","Present Perfect passt nicht nach wish."],de:"Ich wünschte, ich hätte das nicht gesagt."},
{id:"c1-wish:2",m:"If I had accepted the offer, I ___ in Canada now.",o:["would be","would have been","will be","am"],w:["","now zeigt: Folge in der Gegenwart. Also would be.","Typ 1 passt nicht.","Indikativ passt nicht zur irrealen Bedingung."],de:"Hätte ich das Angebot angenommen, wäre ich jetzt in Kanada."},
{id:"c1-wish:3",m:"If only you ___ me earlier!",o:["had told","told","would tell","have told"],w:["","Es geht um die Vergangenheit, das braucht had told.","Nach if only kein would für die Vergangenheit.","Present Perfect passt nicht."],de:"Hättest du es mir doch früher gesagt!"},
{id:"c1-wish:4",g:"I wish the neighbours ___ (stop) making so much noise.",a:["would stop","'d stop"],tr:[["^stop$|stopped","Ärger über andere: wish they would stop."]]},
{id:"c1-wish:5",s:"If I had saved more money I would be able to buy it now",de:"Wenn ich mehr gespart hätte, könnte ich es mir jetzt kaufen."},
{id:"c1-wish:6",e:"I wish I have a bigger flat.",x:3,f:"had",why:"Wunsch über die Gegenwart: wish + Past. I wish I had a bigger flat."},
{id:"c1-wish:7",t:"Ich wünschte, ich wäre am Strand.",a:["I wish I were on the beach","I wish I was on the beach","I wish I were at the beach","I wish I was at the beach","If only I were on the beach","If only I was at the beach"],tr:[["wish i am|wish i would be","Wunsch über die Gegenwart: I wish I were (oder was)."]]}
]},

{id:"c1-inv", lv:"C1", title:"Inversion zur Betonung",
tip:"Negatives oder einschränkendes Wort am Satzanfang → Frage-Wortstellung: Never have I ...",
rule:`Nach negativen oder einschränkenden Ausdrücken am Satzanfang folgt die Wortstellung einer Frage (Hilfsverb vor Subjekt). Wirkt formell und nachdrücklich.
+ Never have I seen such a beautiful place.
+ Not only did they arrive late, but they also forgot the tickets.
+ Rarely do we get such good weather.
+ Under no circumstances should you open this door.
+ Only after the film did I understand the title.
- Never I have seen ...
- Not only they arrived late ...`,
items:[
{id:"c1-inv:0",m:"Never ___ such a delicious meal.",o:["have I had","I have had","I had","had I have"],w:["","Nach Never am Satzanfang Inversion: have I had.","Ohne Hilfsverb vorne keine Inversion.","Hilfsverbstellung falsch."],de:"Noch nie hatte ich so ein leckeres Essen."},
{id:"c1-inv:1",m:"Not only ___ late, but they also forgot the presents.",o:["did they arrive","they arrived","they did arrive","arrived they"],w:["","Nach Not only Inversion mit did: did they arrive.","Wortstellung: did they, nicht they did.","Ein Vollverb wird nicht einfach umgestellt, es braucht did."],de:"Sie kamen nicht nur zu spät, sie vergaßen auch die Geschenke."},
{id:"c1-inv:2",m:"Under no circumstances ___ this door.",o:["should you open","you should open","open you","you open"],w:["","Inversion nötig: should you.","Ohne Hilfsverb keine Inversion.","Kein Hilfsverb, keine Inversion."],de:"Diese Tür darfst du unter keinen Umständen öffnen."},
{id:"c1-inv:3",m:"Rarely ___ such good weather in April.",o:["do we get","we get","get we","we do get"],w:["","Nach Rarely Inversion: do we get.","Vollverb nicht direkt umstellen, sondern do einsetzen.","Wortstellung: do we, nicht we do."],de:"Selten haben wir im April so gutes Wetter."},
{id:"c1-inv:4",g:"Only after the call ___ we understand the problem. (Hilfsverb)",a:["did"],tr:[["^do$","Vergangenheit: did."]]},
{id:"c1-inv:5",s:"Seldom have we had such a wonderful holiday",de:"Selten hatten wir so einen wunderbaren Urlaub."},
{id:"c1-inv:6",e:"Rarely we see such beautiful sunsets.",x:1,f:"do we",why:"Nach Rarely am Satzanfang Inversion mit do: Rarely do we see ..."},
{id:"c1-inv:7",t:"Noch nie habe ich so viel gelacht.",a:["Never have I laughed so much","I have never laughed so much","I've never laughed so much","Never before have I laughed so much"],tr:[["^never i have","Nach Never am Satzanfang Inversion: Never have I laughed ..."]]}
]},

{id:"c1-link", lv:"C1", title:"Konnektoren: despite, although, whereas",
tip:"despite + Nomen oder -ing. although + ganzer Satz. however verbindet zwei Sätze.",
rule:`despite / in spite of + Nomen oder -ing
+ Despite the rain, we went for a walk.
+ Despite feeling tired, she kept going.
- Despite of the rain
- Despite it was raining
although / even though + ganzer Satz
+ Although it was raining, we went for a walk.
however / nevertheless verbinden zwei Sätze (Satzanfang, Komma).
+ The flat is small. However, it's very central.
whereas / while = während, wohingegen (Gegensatz im selben Satz)
+ I love the sea, whereas my wife prefers the mountains.`,
items:[
{id:"c1-link:0",m:"___ the bad weather, the concert was a success.",o:["Despite","Although","Despite of","However"],w:["","Nach although braucht man einen ganzen Satz.","despite steht ohne of.","however verbindet zwei Sätze."],de:"Trotz des schlechten Wetters war das Konzert ein Erfolg."},
{id:"c1-link:1",m:"___ we had little time, we visited the museum.",o:["Although","Despite","In spite","However"],w:["","despite + Nomen, nicht + Satz.","in spite of + Nomen, nicht + Satz.","however leitet keinen Nebensatz ein."],de:"Obwohl wir wenig Zeit hatten, besuchten wir das Museum."},
{id:"c1-link:2",m:"The hotel was expensive. ___, it was worth it.",o:["However","Although","Despite","Whereas"],w:["","although leitet einen Nebensatz ein, keinen neuen Satz.","despite braucht ein Nomen.","whereas verbindet zwei Satzteile in einem Satz."],de:"Das Hotel war teuer. Trotzdem hat es sich gelohnt."},
{id:"c1-link:3",m:"I love the sea, ___ my wife prefers the mountains.",o:["whereas","despite","however","in spite"],w:["","despite braucht ein Nomen.","however steht als neuer Satzanfang.","in spite of braucht ein Nomen."],de:"Ich liebe das Meer, meine Frau dagegen die Berge."},
{id:"c1-link:4",g:"In spite ___ the delay, we arrived on time.",a:["of"],tr:[["^to$|^from$","Es heißt in spite of."]]},
{id:"c1-link:5",s:"Despite the problems we had a great time",de:"Trotz der Probleme hatten wir eine tolle Zeit."},
{id:"c1-link:6",e:"Despite of the rain, we went for a walk.",x:1,f:"–",why:"despite steht ohne of. Entweder despite the rain oder in spite of the rain."},
{id:"c1-link:7",t:"Obwohl er müde war, half er uns.",a:["Although he was tired, he helped us","Even though he was tired, he helped us","Though he was tired, he helped us","Although he was tired he helped us","He helped us although he was tired","He helped us even though he was tired","Despite being tired, he helped us"],tr:[["despite he","despite + Nomen oder -ing, nicht + Satz. Mit Satz: although."]]}
]},

{id:"c1-cleft", lv:"C1", title:"Betonen mit What ... und It is ... that",
tip:"What I need is ... / It was Tom who ... – so hebst du einen Teil des Satzes hervor.",
rule:`Mit Spaltsätzen (cleft sentences) rückst du etwas in den Fokus.
What-Satz: What + Subjekt + Verb + is/was + Fokus
+ What I need is a holiday. (statt: I need a holiday.)
+ What surprised me was the price.
It-Satz: It is/was + Fokus + who/that + Rest
+ It was my sister who found the keys. (nicht jemand anderes)
+ It's the noise that bothers me.
The thing / The reason / All ...
+ All I want is some peace and quiet.
- What I need it is a holiday.`,
items:[
{id:"c1-cleft:0",m:"___ I really need is a long holiday.",o:["What","That","Which","It"],w:["","That leitet hier keinen Spaltsatz ein.","Which braucht ein Bezugswort davor.","It is ... that hat eine andere Form."],de:"Was ich wirklich brauche, ist ein langer Urlaub."},
{id:"c1-cleft:1",m:"It was my brother ___ found the solution.",o:["who","which","what","whose"],w:["","which steht für Sachen.","what passt nicht in It was ... who.","whose heißt dessen."],de:"Es war mein Bruder, der die Lösung gefunden hat."},
{id:"c1-cleft:2",m:"What surprised me ___ how friendly everyone was.",o:["was","it was","were","that"],w:["","it ist hier doppelt. What surprised me was ...","Der What-Teil ist Einzahl: was.","Es fehlt das Verb."],de:"Was mich überrascht hat, war, wie freundlich alle waren."},
{id:"c1-cleft:3",m:"___ I want is some peace and quiet.",o:["All","Everything what","That all","Which"],w:["","everything what ist ein Germanismus (alles was).","Wortstellung falsch.","Which passt hier nicht."],de:"Alles, was ich will, ist etwas Ruhe."},
{id:"c1-cleft:4",g:"It's the noise ___ annoys me, not the heat.",a:["that","which"],tr:[["\\bwhat\\b","Im It-Spaltsatz: that (oder which), nicht what."]]},
{id:"c1-cleft:5",s:"What I like most about my job is the team",de:"Was ich an meinem Job am meisten mag, ist das Team."},
{id:"c1-cleft:6",e:"What I need it is more sleep.",x:3,f:"–",why:"Im What-Spaltsatz kein zusätzliches it: What I need is more sleep."},
{id:"c1-cleft:7",t:"Was mich stört, ist der Lärm.",a:["What bothers me is the noise","What annoys me is the noise","What disturbs me is the noise","The thing that bothers me is the noise","It's the noise that bothers me","It is the noise that bothers me"],tr:[["what me","Wortstellung: What bothers me is ..."],["that what","Nur What, nicht that what."]]}
]}
]
});
