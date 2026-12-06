from struct import pack, unpack

class BasicRec:

    def __init__(self, name, measurements):
        self._name = name
        self._measurements = measurements

    @staticmethod
    def key(record):
        assert isinstance(record, BasicRec)
        return record._name

    def __str__(self):
        joined = ", ".join(str(m) for m in self._measurements)
        return f"{self._name}:[{joined}]"

    @staticmethod
    def get_record_length(header):
        return unpack("i", header)[0]

    @staticmethod
    def get_header_size():
        return 4

    @staticmethod
    def pack_to_file(record):
        as_string = str(record)
        return BasicRec.pack_string(as_string)

    @staticmethod
    def unpack_from_file(buffer):
        as_string = BasicRec.unpack_string(buffer)
        name, measurements_string = as_string.split(":")
        values = measurements_string.strip("[]")
        measurements = [int(v) for v in values.split(",")]
        return BasicRec(name, measurements)

    @staticmethod
    def pack_string(as_string):
        as_bytes = bytes(as_string, "utf-8")
        header = pack("i", len(as_bytes))
        format = f"{len(as_bytes)}s"
        body = pack(format, as_bytes)
        return header + body

    @staticmethod
    def unpack_string(buffer):
        header, body = buffer[:4], buffer[4:]
        length = unpack("i", header)[0]
        format = f"{length}s"
        result = unpack(format, body)[0]
        return str(result, "utf-8")