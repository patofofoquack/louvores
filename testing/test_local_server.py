"""Testes offline da bancada de atualização. Rodar: python -m unittest testing/test_local_server.py"""
import importlib.util
import io
import json
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location("louvores_local", Path(__file__).with_name("local-server.py"))
app = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(app)

def fixture_zip(entries):
    data=io.BytesIO()
    with zipfile.ZipFile(data,"w",zipfile.ZIP_DEFLATED) as z:
        for name,contents in entries.items():
            z.writestr("louvores-testing/"+name,contents)
    return data.getvalue()

class LocalUpdaterTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)
        self.p1=patch.object(app,"DATA",self.root)
        self.p2=patch.object(app,"WORK",self.root/"workspace")
        self.p1.start();self.p2.start()
        self.addCleanup(self.p1.stop);self.addCleanup(self.p2.stop)
        app.WORK.mkdir()
    def test_update_only_allowlisted_files(self):
        zipbytes=fixture_zip({"index.html":"nova versão","testing/local-dashboard.html":"painel","dados/historico.json":"DADO REAL","secrets.txt":"SECRETO"})
        with patch.object(app,"check_update",return_value={"sha":"a"*40,"remote":"a"*12,"available":True}), patch.object(app,"fetch_bytes",return_value=zipbytes):
            result=app.apply_update()
        self.assertTrue(result["updated"])
        self.assertEqual((app.WORK/"index.html").read_text(),"nova versão")
        self.assertFalse((app.WORK/"dados/historico.json").exists())
        self.assertFalse((app.WORK/"secrets.txt").exists())
        self.assertEqual(json.loads((app.DATA/"version.json").read_text())["sha"],"a"*40)
    def test_missing_index_does_not_change_existing_code(self):
        (app.WORK/"index.html").write_text("anterior")
        with patch.object(app,"check_update",return_value={"sha":"b"*40,"remote":"b"*12,"available":True}), patch.object(app,"fetch_bytes",return_value=fixture_zip({"testing/local-dashboard.html":"only"})):
            with self.assertRaises(ValueError):app.apply_update()
        self.assertEqual((app.WORK/"index.html").read_text(),"anterior")
        self.assertFalse((app.DATA/"version.json").exists())
    def test_no_update(self):
        with patch.object(app,"check_update",return_value={"sha":"c"*40,"remote":"c"*12,"current":"c"*12,"available":False}):
            self.assertFalse(app.apply_update()["updated"])
if __name__=="__main__": unittest.main()
