"""用本目录提供的 SHA-256 清单校验离线放映室。仅限读操作。"""
import argparse
import hashlib
from pathlib import Path
from zipfile import BadZipFile, ZipFile

HERE = Path(__file__).resolve().parent


def manifest(name):
    lines = (HERE / name).read_text(encoding='utf-8').splitlines()
    return {path: digest for digest, path in (row.split('  ', 1) for row in lines if row)}


def digest(stream):
    state = hashlib.sha256()
    for block in iter(lambda: stream.read(1024 * 1024), b''):
        state.update(block)
    return state.hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path, help='完整压缩包的路径')
    target = parser.parse_args().archive
    expected = manifest('archive.sha256')
    with target.open('rb') as source:
        if digest(source) != manifest('SHA256SUMS')['cyrene-17-films.zip']:
            raise SystemExit('压缩包校验值不匹配。请确认文件已下载完整，并核对发布版本。')
    with ZipFile(target) as archive:
        names = archive.namelist()
        if len(names) != len(expected) or set(names) != set(expected):
            raise SystemExit('包内文件清单与归档不符。')
        for path, check in expected.items():
            with archive.open(path) as source:
                if digest(source) != check:
                    raise SystemExit('文件校验未通过，' + path)
    count = sum(path.endswith('.mp4') for path in expected)
    print(f'压缩包及包内 {len(names)} 个文件均通过校验，含 {count} 条 MP4。')


if __name__ == '__main__':
    try:
        main()
    except (OSError, BadZipFile) as exc:
        raise SystemExit(str(exc)) from None
