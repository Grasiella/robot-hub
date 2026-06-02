from core.algorithms.base import Algorithm


class AlgorithmRegistry:
    def __init__(self):
        self._algorithms: dict[str, Algorithm] = {}

    def register(self, algorithm: Algorithm):
        self._algorithms[algorithm.name] = algorithm

    def get(self, name: str) -> Algorithm:
        algo = self._algorithms.get(name)
        if algo is None:
            raise ValueError(f"Unknown algorithm: {name}")
        return algo

    def stop_all(self, robot, ros_client):
        for algo in self._algorithms.values():
            try:
                algo.stop(robot, ros_client)
            except Exception:
                pass
