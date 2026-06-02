set -e

NUM=$1
if [[ -z "$NUM" ]]; then
    echo "Usage: $0 <robot-number> (1, 2, 3, 4 or 5)"
    exit 1
fi

PADDED=$(printf "%02d" "$NUM")
USER="jetson-${PADDED}"
IP="192.168.178.10${NUM}"
SCRIPT_DIR="$(dirname "$0")"
LEO_SERVICE_FILE="${SCRIPT_DIR}/jetson-${PADDED}-leo-ros.service"
ROSBRIDGE_SERVICE_FILE="${SCRIPT_DIR}/jetson-${PADDED}-rosbridge.service"

if [[ ! -f "$LEO_SERVICE_FILE" ]]; then
    echo "Service file not found: $LEO_SERVICE_FILE"
    exit 1
fi

if [[ ! -f "$ROSBRIDGE_SERVICE_FILE" ]]; then
    echo "Service file not found: $ROSBRIDGE_SERVICE_FILE"
    exit 1
fi

echo "Deploying to $USER@$IP..."

scp "$LEO_SERVICE_FILE" "${USER}@${IP}:/tmp/leo-ros.service"
scp "$ROSBRIDGE_SERVICE_FILE" "${USER}@${IP}:/tmp/rosbridge.service"

ssh -t "${USER}@${IP}" "
    sudo mv /tmp/leo-ros.service /etc/systemd/system/leo-ros.service &&
    sudo mv /tmp/rosbridge.service /etc/systemd/system/jetson-${PADDED}-rosbridge.service &&
    sudo systemctl daemon-reload &&
    sudo systemctl enable leo-ros.service &&
    sudo systemctl restart leo-ros.service &&
    sudo systemctl enable jetson-${PADDED}-rosbridge.service &&
    sudo systemctl restart jetson-${PADDED}-rosbridge.service &&
    echo '--- leo-ros status ---' &&
    sudo systemctl status leo-ros.service --no-pager &&
    echo '--- rosbridge status ---' &&
    sudo systemctl status jetson-${PADDED}-rosbridge.service --no-pager
"

echo "Done. Robot $NUM will now start ROS and rosbridge automatically on boot."
