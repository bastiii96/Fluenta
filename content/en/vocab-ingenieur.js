/* Rubrik Ingenieurwesen & Konstruktion: Fachwortschatz für Ingenieure, Konstrukteure und Techniker.
   Wörter, die es schon in „Technik & Handwerk“ gibt, wandern automatisch in diese Sets. */
Fluenta.pack({
id: "vocab-ingenieur", title: "Ingenieurwesen & Konstruktion",
vocab: [
{ lv: "A2", rub: "ingenieur", set: "ing-a2", title: "Ingenieur: Grundbegriffe", words: [
["engineer", "Ingenieur(in)", "She works as a design engineer.", "Ingenieur = engineer, nicht engineur."],
["design", "Konstruktion, Entwurf", "The new design is lighter.", "Konstruktion (Ergebnis) = design, nicht construction (Bau)."],
["drawing", "Zeichnung (technisch)", "Please check the drawing."],
["frame", "Rahmen", "The frame is made of high-strength steel."],
["weight", "Gewicht", "The weight is 3.5 tonnes."],
["length", "Länge", "The overall length is 7 metres."],
["width", "Breite", "The width must not exceed 2.55 metres."],
["height", "Höhe", "Check the height of the vehicle."],
["steel", "Stahl", "We use steel for the main frame."],
["aluminium", "Aluminium", "The cover is made of aluminium.", "Britisch: aluminium, amerikanisch: aluminum."],
["to measure", "messen", "Please measure the gap again."],
["spare part", "Ersatzteil", "We keep spare parts in stock."]
]},
{ lv: "B1", rub: "ingenieur", set: "ing-b1", title: "Ingenieur: Konstruktion und Bauteile", words: [
["payload", "Nutzlast", "The truck has a payload of 12 tonnes."],
["gross vehicle weight", "zulässiges Gesamtgewicht", "The gross vehicle weight is 26 tonnes."],
["axle", "Achse", "The rear axle needs to be replaced."],
["axle load", "Achslast", "The front axle load is too high."],
["chassis", "Fahrgestell", "The body is mounted on the chassis."],
["load capacity", "Tragfähigkeit", "Check the load capacity of the crane."],
["component", "Bauteil, Komponente", "Each component is tested before assembly."],
["assembly", "Montage, Baugruppe", "The assembly takes three days."],
["to assemble", "montieren, zusammenbauen", "We assemble the parts in hall 2."],
["bolt", "Schraube (mit Mutter), Bolzen", "Two bolts were missing.", "screw = Schraube ins Material, bolt = mit Mutter."],
["to weld", "schweißen", "The brackets are welded to the frame."],
["weld seam", "Schweißnaht", "There is a crack in the weld seam."],
["bracket", "Halter, Konsole", "The bracket holds the cylinder."],
["hydraulic cylinder", "Hydraulikzylinder", "The hydraulic cylinder is leaking."],
["prototype", "Prototyp", "We built a prototype in three months."],
["requirement", "Anforderung", "The part meets all requirements."]
]},
{ lv: "B2", rub: "ingenieur", set: "ing-b2", title: "Ingenieur: Berechnung und Qualität", words: [
["tolerance", "Toleranz", "The tolerance is ±1 mm."],
["deviation", "Abweichung", "There is a deviation of 2 mm from the drawing.", "a deviation of (Betrag) from (Bezug)."],
["torque", "Drehmoment", "The torque must not exceed 80 Nm."],
["centre of gravity", "Schwerpunkt", "The load shifts the centre of gravity backwards."],
["stress", "Spannung (mechanisch)", "The stress in the frame is too high.", "stress = Spannung im Bauteil. Elektrische Spannung = voltage."],
["load case", "Lastfall", "We calculated three load cases."],
["safety factor", "Sicherheitsfaktor", "We use a safety factor of 1.5."],
["to dimension", "auslegen, dimensionieren", "The beam is dimensioned for 10 tonnes."],
["cross-section", "Querschnitt", "The cross-section of the profile is rectangular."],
["stiffness", "Steifigkeit", "We need more stiffness in the rear section."],
["wear", "Verschleiß", "Check the bushings for wear."],
["specification", "Spezifikation, Vorgabe", "The part does not meet the specification."],
["bill of materials", "Stückliste", "Please update the bill of materials.", "Abkürzung: BOM."],
["engineering change", "technische Änderung", "Every engineering change needs approval."],
["to retrofit", "nachrüsten", "We can retrofit older vehicles with the new system."],
["validation", "Absicherung, Validierung", "The validation tests start in March."],
["approval", "Freigabe, Zulassung", "We are still waiting for type approval."],
["to troubleshoot", "Fehler suchen und beheben", "We spent all day troubleshooting the machine."]
]},
{ lv: "C1", rub: "ingenieur", set: "ing-c1", title: "Ingenieur: Analyse und Entwicklung", words: [
["fatigue", "Materialermüdung", "The crack was caused by metal fatigue."],
["yield strength", "Streckgrenze", "The steel has a yield strength of 700 MPa."],
["finite element analysis", "Finite-Elemente-Berechnung (FEM)", "The finite element analysis shows a hot spot near the weld.", "Abkürzung: FEA (nicht FEM)."],
["failure mode", "Ausfallart, Fehlerart", "We analysed every failure mode in the FMEA."],
["root cause", "Grundursache", "We need to find the root cause first."],
["lightweight design", "Leichtbau", "Lightweight design increases the payload."],
["load-bearing", "tragend", "This is a load-bearing structure."],
["notch", "Kerbe", "The notch reduces the fatigue strength."],
["to deform", "sich verformen", "The panel deformed under load."],
["deflection", "Durchbiegung", "The maximum deflection is 4 mm."],
["design freeze", "Konstruktionsstand einfrieren", "Design freeze is planned for June."],
["trade-off", "Zielkonflikt, Abwägung", "There's a trade-off between weight and cost."],
["corrective action", "Abstellmaßnahme", "We have defined three corrective actions."],
["to scale up", "hochskalieren, in Serie überführen", "The challenge is to scale up production."]
]}
],
dialogs: [
{id:"d:vocab-ingenieur:0",lv:"B1",rub:"ingenieur",c:"Customer: What's the maximum payload of this version?",o:["It's 12 tonnes, depending on the body and equipment.","It can carry 12 tonnes heavy.","The payload makes 12 tonnes."],w:["","Doppelt: carry 12 tonnes reicht, heavy weglassen.","makes ist Deutsch gedacht (macht). Richtig: is."]},
{id:"d:vocab-ingenieur:1",lv:"B1",rub:"ingenieur",c:"Colleague: Have you checked the drawing?",o:["Yes, but the dimensions in section B don't match the model.","Yes, the sizes are not passing.","Yes, it stimmt not."],w:["","Unnatürlich. Maße = dimensions, passen = match.","Deutsch gemischt."]},
{id:"d:vocab-ingenieur:2",lv:"B2",rub:"ingenieur",c:"Project manager: Can we save weight on the frame?",o:["Possibly, but we'd need to check the stiffness and the fatigue strength first.","Yes, we make it thinner. That's easy, we don't need to check anything for that.","No, that's impossible."],w:["","Zu schnell und ohne Absicherung, klingt unprofessionell.","Pauschal, ohne Begründung."]},
{id:"d:vocab-ingenieur:3",lv:"B2",rub:"ingenieur",c:"Supplier: The tolerance you've specified is very tight.",o:["Understood. Which tolerance could you hold reliably, and at what cost?","Then make it better. That's your job, and we're not going to discuss it.","The tolerance is the tolerance."],w:["","Fordernd, ohne Lösung.","Stur, beendet das Gespräch."]},
{id:"d:vocab-ingenieur:4",lv:"C1",rub:"ingenieur",c:"Quality manager: We've had three cracks in the same weld this month.",o:["Then we should stop and do a proper root cause analysis before we change anything.","Let's just make the weld thicker, then we won't have to think about it any more.","Cracks happen sometimes."],w:["","Symptom behandeln ohne Ursache, typischer Fehler.","Verharmlost ein Sicherheitsrisiko."]},
{id:"d:vocab-ingenieur:5",lv:"C1",rub:"ingenieur",c:"Customer: Can you guarantee the new design won't fail?",o:["No design is risk-free, but it has passed all validation tests with a safety factor of 1.5.","Yes, 100 %.","We hope so."],w:["","Unseriös: Ingenieure versprechen keine absolute Sicherheit.","Klingt unsicher und unprofessionell."]}
]
});
