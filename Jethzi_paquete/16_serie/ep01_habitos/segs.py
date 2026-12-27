import json
S=[
 dict(tts="",show="",bg="espiritualidad",ex="sonrisa",sc="intro",fix=3.2),
 dict(tts="Todos los eneros me pasa lo mismo. Hago una lista de propósitos, y para febrero ya no sé dónde la dejé.",bg="02_charla",ex="ups",sc="lista"),
 dict(tts="Este año quise entender por qué.",bg="02_charla",ex="duda",sc="lista2"),
 dict(tts="Primero, algo que me sorprendió. Esa frase famosa de Aristóteles, somos lo que hacemos repetidamente, no la dijo él.",show="Primero, algo que me sorprendió. Esa frase famosa de Aristóteles, “somos lo que hacemos repetidamente”, no la dijo él.",bg="espiritualidad",ex="revelacion",sc="frase"),
 dict(tts="La escribió Will Durant en mil novecientos veintiséis, resumiendo sus ideas en su Historia de la filosofía.",show="La escribió Will Durant en 1926, resumiendo sus ideas en su Historia de la filosofía.",bg="espiritualidad",ex="calma",sc="durant"),
 dict(tts="Lo que Aristóteles sí escribió, en la Ética a Nicómaco, es que nos volvemos justos haciendo cosas justas. Practicando.",bg="espiritualidad",ex="calma",sc="aristoteles"),
 dict(tts="En el cerebro pasa algo parecido. La neurocientífica Ann Graybiel, del eme i te, explica que una zona llamada ganglios basales va juntando los pasos de una rutina en un solo bloque.",show="En el cerebro pasa algo parecido. La neurocientífica Ann Graybiel, del MIT, explica que una zona llamada ganglios basales va juntando los pasos de una rutina en un solo bloque.",bg="neurociencia",ex="revelacion",sc="cerebro"),
 dict(tts="Por eso, con el tiempo, ya ni lo piensas.",bg="neurociencia",ex="calma",sc="bloques"),
 dict(tts="¿Y cuánto tarda? Seguro has oído lo de los veintiún días.",show="¿Y cuánto tarda? Seguro has oído lo de los 21 días.",bg="02_charla",ex="duda",sc="cal21"),
 dict(tts="Phillippa Lally y su equipo, del University College London, siguieron a noventa y seis personas que querían crear un hábito nuevo, como comer fruta o caminar después del almuerzo.",show="Phillippa Lally y su equipo, del University College London, siguieron a 96 personas que querían crear un hábito nuevo, como comer fruta o caminar después del almuerzo.",bg="02_charla",ex="calma",sc="lally"),
 dict(tts="La mediana fue de sesenta y seis días. Y hubo de todo: desde dieciocho hasta doscientos cincuenta y cuatro.",show="La mediana fue de 66 días. Y hubo de todo: desde 18 hasta 254.",bg="02_charla",ex="revelacion",sc="curva"),
 dict(tts="Lo que más me alivió: saltarse un día no arruinaba el proceso.",bg="02_charla",ex="sonrisa",sc="fallo"),
 dict(tts="Hay un truco que tiene estudios detrás: decidir de antemano cuándo y dónde. Cuando termine el café, leo diez minutos. El psicólogo Peter Gollwitzer lo llama intenciones de implementación.",show="Hay un truco que tiene estudios detrás: decidir de antemano cuándo y dónde. “Cuando termine el café, leo diez minutos.” El psicólogo Peter Gollwitzer lo llama intenciones de implementación.",bg="02_charla",ex="revelacion",sc="sientonces"),
 dict(tts="Así que este año voy a probar con una sola cosa pequeña, pegada a algo que ya hago. Y si un día fallo, sigo al siguiente.",bg="espiritualidad",ex="calma",sc="valle"),
 dict(tts="¿Tú qué hábito quieres empezar? Cuéntamelo y lo intentamos juntos.",bg="espiritualidad",ex="sonrisa",sc="cierre"),
]
for s in S: s.setdefault('show',s['tts'])
json.dump(S,open('segs_src.json','w'),ensure_ascii=False,indent=1)
# estimated timing (replaced after voice)
t=0;out=[]
for i,s in enumerate(S):
    d=s.get('fix') or len(s['tts'])/14.5+0.5
    out.append(dict(s=round(t,3),e=round(t+d,3)));t+=d
json.dump(out,open('timing.json','w'))
print(round(t,1))
