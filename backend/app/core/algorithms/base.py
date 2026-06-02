class Algorithm:
    name: str

    def start(self, robot, ros_client, config: dict):
        raise NotImplementedError

    def stop(self, robot, ros_client):
        raise NotImplementedError
